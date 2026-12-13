import type { ParamValue } from "@/lib/simulator/catalog";

import { cabImpulse, driveCurve, knobGain, noteSeconds, reverbImpulse } from "./dsp";
import { AMPS, CABS } from "./voicings";

type Values = Record<string, ParamValue>;

export interface Effect {
  input: AudioNode;
  output: AudioNode;
  set: (values: Values) => void;
  stop?: () => void;
}

function kit(ctx: BaseAudioContext) {
  const glide = (param: AudioParam, value: number) =>
    param.setTargetAtTime(value, ctx.currentTime, 0.02);
  const gain = (value = 1) => new GainNode(ctx, { gain: value });
  const eq = (type: BiquadFilterType, frequency: number, q = 0.8) =>
    new BiquadFilterNode(ctx, { type, frequency, Q: q });
  const shaper = (hardness: number, bias = 0) =>
    new WaveShaperNode(ctx, { curve: driveCurve(hardness, bias), oversample: "4x" });
  const chain = (...nodes: AudioNode[]) => {
    nodes.reduce((from, to) => from.connect(to));
    return { input: nodes[0], output: nodes[nodes.length - 1] };
  };
  const buffer = (data: Float32Array<ArrayBuffer>) => {
    const out = ctx.createBuffer(1, data.length, ctx.sampleRate);
    out.copyToChannel(data, 0);
    return out;
  };
  /** Свёртка с импульсом, который можно заменить на ходу новым узлом. */
  const convolver = () => {
    const input = gain();
    const output = gain();
    let node: ConvolverNode | null = null;
    let key = "";
    const load = (next: string, make: () => Float32Array<ArrayBuffer>) => {
      if (next === key) return;
      key = next;
      const fresh = new ConvolverNode(ctx, { disableNormalization: true });
      fresh.buffer = buffer(make());
      input.connect(fresh).connect(output);
      if (node) {
        input.disconnect(node);
        node.disconnect();
      }
      node = fresh;
    };
    return { input, output, load };
  };
  // Параметры меняются плавно, чтобы не щёлкало
  return { ctx, glide, gain, eq, shaper, chain, convolver };
}

type Kit = ReturnType<typeof kit>;
const num = (values: Values, id: string) => values[id] as number;

function compressor({ ctx, glide, gain, shaper, chain }: Kit, model: string): Effect {
  const comp = new DynamicsCompressorNode(ctx, { ratio: 6, knee: 6, release: 0.2 });
  const clip = shaper(1.2);
  const out = gain();
  const soft = model === "comparoma";
  const ends = soft ? chain(comp, clip, out) : chain(comp, out);
  return {
    ...ends,
    set: (v) => {
      glide(comp.threshold, -10 - num(v, "sustain") * 0.35);
      if (soft) glide(comp.attack, 0.001 + num(v, "attack") * 0.0005);
      const drive = soft ? 1 + num(v, "clipping") / 100 : 1;
      glide(out.gain, knobGain(num(v, "output")) * drive);
    },
  };
}

function drive({ glide, gain, eq, shaper, chain }: Kit, model: string): Effect {
  const tight = eq("highpass", model === "governor" ? 120 : 200);
  const pre = gain();
  const clip = shaper(model === "governor" ? 3 : 2, 0.1);
  const bass = eq("lowshelf", 150);
  const middle = eq("peaking", 700);
  const treble = eq("highshelf", 2500);
  const tone = eq("lowpass", 8000);
  const out = gain();
  return {
    ...chain(tight, pre, clip, bass, middle, treble, tone, out),
    set: (v) => {
      glide(pre.gain, 1 + (num(v, "gain") / 100) ** 2 * (model === "governor" ? 40 : 25));
      glide(out.gain, knobGain(num(v, "volume")) * 0.6);
      if (model === "governor") {
        glide(bass.gain, (num(v, "bass") - 50) * 0.24);
        glide(middle.gain, (num(v, "middle") - 50) * 0.24);
        glide(treble.gain, (num(v, "treble") - 50) * 0.24);
      } else {
        glide(tone.frequency, 1500 + num(v, "tone") * 80);
        glide(middle.gain, (num(v, "voice") - 50) * 0.24);
      }
    },
  };
}

function amp({ glide, gain, eq, shaper, chain }: Kit, model: string): Effect {
  const voice = AMPS[model];
  const tight = eq("highpass", 70);
  const pre = gain();
  const tube = shaper(voice.hardness, 0.15);
  const bass = eq("lowshelf", 180);
  const middle = eq("peaking", 650);
  const treble = eq("highshelf", 3000);
  const out = gain();
  return {
    ...chain(tight, pre, tube, bass, middle, treble, out),
    set: (v) => {
      glide(pre.gain, 0.6 + (num(v, "volume") / 100) ** 2 * voice.gain);
      // У Tweed Chap тембра нет, как на приборе
      const tone = (id: string) => (((v[id] as number | undefined) ?? 50) - 50) * 0.24;
      glide(bass.gain, voice.bass + tone("bass"));
      glide(middle.gain, voice.middle + tone("middle"));
      // Tone у Tweed Lux открывает верх, Tone Cut у Voxy, наоборот, срезает
      const top = tone("tone") - (((v.toneCut as number | undefined) ?? 60) - 60) * 0.24;
      glide(treble.gain, voice.treble + tone("treble") + top + (v.bright ? 3 : 0));
      // У Voxy общая громкость называется Master
      // На приборе усилитель с Volume около нуля молчит; 20 — заводское значение
      const quiet = Math.min(1, num(v, "volume") / 20);
      glide(out.gain, knobGain(num(v, "master" in v ? "master" : "output")) * 0.6 * quiet);
    },
  };
}

function cab({ ctx, glide, gain, eq, convolver }: Kit, model: string): Effect {
  const conv = convolver();
  const low = eq("highpass", 10);
  const high = eq("lowpass", 20000);
  const out = gain();
  conv.output.connect(low).connect(high).connect(out);
  return {
    input: conv.input,
    output: out,
    set: (v) => {
      const mic = v.mic as string;
      const position = v.position as string;
      conv.load(`${mic} ${position}`, () => cabImpulse(ctx.sampleRate, CABS[model], mic, position));
      // Крайние значения — это «Off»: фильтр уходит за пределы слышимого
      glide(low.frequency, num(v, "lowCut") < 20 ? 10 : num(v, "lowCut"));
      glide(high.frequency, Math.min(num(v, "hiCut"), 20000));
      glide(out.gain, knobGain(num(v, "volume")));
    },
  };
}

function graphicEq({ glide, gain, eq, chain }: Kit): Effect {
  const bands = { b125: 125, b400: 400, b800: 800, b1600: 1600, b4000: 4000 };
  const filters = Object.values(bands).map((freq) => eq("peaking", freq, 1.2));
  const out = gain();
  return {
    ...chain(...filters, out),
    set: (v) => {
      Object.keys(bands).forEach((id, i) => glide(filters[i].gain, num(v, id) * 0.24));
      glide(out.gain, knobGain(num(v, "volume")));
    },
  };
}

function chorus({ ctx, glide, gain, eq }: Kit): Effect {
  const input = gain();
  const output = gain();
  const delay = new DelayNode(ctx, { delayTime: 0.012, maxDelayTime: 0.05 });
  const tone = eq("lowpass", 5000);
  const lfo = new OscillatorNode(ctx, { frequency: 0.5 });
  const depth = gain(0);
  lfo.connect(depth).connect(delay.delayTime);
  lfo.start();
  input.connect(output);
  input.connect(delay).connect(tone).connect(gain(0.7)).connect(output);
  return {
    input,
    output,
    set: (v) => {
      // Sync привязывает скорость к темпу 120: один цикл на выбранную длительность
      glide(lfo.frequency, v.sync ? 1 / noteSeconds(v.rateDiv as string) : num(v, "rate"));
      glide(depth.gain, (num(v, "depth") / 100) * 0.006);
      glide(tone.frequency, 1500 + num(v, "tone") * 80);
    },
    stop: () => lfo.stop(),
  };
}

function delay({ ctx, glide, gain, eq }: Kit): Effect {
  const input = gain();
  const output = gain();
  const line = new DelayNode(ctx, { delayTime: 0.375, maxDelayTime: 4 });
  const dark = eq("lowpass", 2800);
  const feedback = gain(0.3);
  const wet = gain(0.3);
  input.connect(output);
  input.connect(line).connect(dark).connect(wet).connect(output);
  dark.connect(feedback).connect(line);
  return {
    input,
    output,
    set: (v) => {
      // Time B% и Spread делают стерео на приборе; здесь звук моно
      const time = v.sync ? noteSeconds(v.timeDiv as string) : num(v, "timeMs") / 1000;
      glide(line.delayTime, time);
      // Не выше 0.9, иначе повторы растут без конца
      glide(feedback.gain, (num(v, "feedback") / 100) * 0.9);
      glide(wet.gain, (num(v, "mix") / 100) * (num(v, "level") / 50));
    },
    stop: () => feedback.disconnect(),
  };
}

function reverb({ ctx, glide, gain, eq, convolver }: Kit): Effect {
  const input = gain();
  const output = gain();
  const conv = convolver();
  const early = new DelayNode(ctx, { delayTime: 0.1, maxDelayTime: 0.3 });
  const low = eq("highpass", 100);
  const high = eq("lowpass", 6000);
  const wet = gain(0.3);
  const dry = gain();
  input.connect(dry).connect(output);
  input.connect(early).connect(conv.input);
  conv.output.connect(low).connect(high).connect(wet).connect(output);
  return {
    input,
    output,
    set: (v) => {
      // Шаг 0.2 с: не пересчитываем импульс на каждое деление ручки
      const seconds = Math.round((0.4 + num(v, "decay") * 0.05) * 5) / 5;
      conv.load(String(seconds), () => reverbImpulse(ctx.sampleRate, seconds));
      glide(early.delayTime, num(v, "preDelay") / 1000);
      glide(low.frequency, 40 + num(v, "lowDamp") * 5);
      glide(high.frequency, 12000 - num(v, "hiDamp") * 100);
      glide(wet.gain, (num(v, "mix") / 100) * 2);
      // Выше середины Mix убирает чистый сигнал: на 100 остаются одни отражения
      glide(dry.gain, Math.min(1, (100 - num(v, "mix")) / 50));
    },
  };
}

function volume({ glide, gain }: Kit): Effect {
  const node = gain();
  return {
    input: node,
    output: node,
    set: (v) => glide(node.gain, (num(v, "volume") / 100) ** 2),
  };
}

/** Узлы Web Audio для одного блока цепочки. */
export function createEffect(ctx: BaseAudioContext, type: string, model: string): Effect {
  const k = kit(ctx);
  switch (type) {
    case "DYN":
      return compressor(k, model);
    case "DRV":
      return drive(k, model);
    case "AMP":
      return amp(k, model);
    case "CAB":
      return cab(k, model);
    case "EQ":
      return graphicEq(k);
    case "MOD":
      return chorus(k);
    case "DLY":
      return delay(k);
    case "RVB":
      return reverb(k);
    default:
      return volume(k);
  }
}
