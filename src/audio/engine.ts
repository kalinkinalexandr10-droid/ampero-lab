import type { PresetData } from "@/lib/preset/schema";
import { createBlock } from "@/lib/simulator/state";

import { dbToGain, knobGain } from "./dsp";
import { createEffect, type Effect } from "./effects";
import { toneCutoff, volumeGain } from "./guitar";

type Chain = PresetData["chain"];

/**
 * Собирает цепочку пресета из узлов Web Audio:
 * сигнал → включённые блоки по порядку слотов → громкость патча → мастер → лимитер.
 */
export class AudioEngine {
  private ctx = new AudioContext({ latencyHint: "interactive" });
  private input = new GainNode(this.ctx);
  // Ручки Tone и Volume самой гитары стоят перед эффектами
  private tone = new BiquadFilterNode(this.ctx, {
    type: "lowpass",
    Q: -3,
    frequency: this.ctx.sampleRate / 2,
  });
  private pot = new GainNode(this.ctx);
  private level = new GainNode(this.ctx);
  private master = new GainNode(this.ctx, { gain: 0.5 });
  private analyser = new AnalyserNode(this.ctx, { fftSize: 2048 });
  private samples = new Float32Array(2048);
  private volume = 0.5;
  private effects: Effect[] = [];
  private structure: string | null = null;
  private current: { source: AudioBufferSourceNode; fade: GainNode; started: number } | null = null;
  private live: { stream: MediaStream; source: MediaStreamAudioSourceNode } | null = null;
  private closed = false;

  constructor() {
    this.tone.connect(this.pot).connect(this.input);
    const limiter = new DynamicsCompressorNode(this.ctx, {
      threshold: -6,
      knee: 0,
      ratio: 20,
      attack: 0.002,
      release: 0.1,
    });
    // Лимитер Web Audio сам добавляет усиление, поэтому после него убираем около 4 дБ
    const trim = new GainNode(this.ctx, { gain: 0.6 });
    this.level.connect(this.master).connect(limiter).connect(trim).connect(this.analyser);
    this.analyser.connect(this.ctx.destination);
  }

  setChain(chain: Chain, patchLevel: number) {
    const active = chain.filter((block) => block.on).sort((a, b) => a.slot - b.slot);
    // Пока состав тот же, меняем только параметры
    const structure = active.map((block) => `${block.slot}:${block.model}`).join();
    if (structure !== this.structure) {
      this.structure = structure;
      this.rebuild(active);
    }
    // В файле или ссылке часть значений может отсутствовать: берём умолчания
    active.forEach((block, i) =>
      this.effects[i].set(createBlock(block.model, block.values).values),
    );
    this.level.gain.setTargetAtTime(knobGain(patchLevel), this.ctx.currentTime, 0.02);
  }

  private rebuild(active: Chain) {
    this.input.disconnect();
    for (const effect of this.effects) {
      effect.stop?.();
      effect.output.disconnect();
    }
    this.effects = active.map((block) => createEffect(this.ctx, block.type, block.model));
    let tail: AudioNode = this.input;
    for (const effect of this.effects) {
      tail.connect(effect.input);
      tail = effect.output;
    }
    tail.connect(this.level);
    // Нарастание с нуля прячет щелчок при перестройке
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(0, now);
    this.master.gain.linearRampToValueAtTime(this.volume, now + 0.05);
  }

  setVolume(percent: number) {
    this.volume = percent / 100;
    this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
  }

  setGuitar(volume: number, tone: number) {
    const now = this.ctx.currentTime;
    this.pot.gain.setTargetAtTime(volumeGain(volume), now, 0.02);
    this.tone.frequency.setTargetAtTime(toneCutoff(tone, this.ctx.sampleRate), now, 0.02);
  }

  get rate() {
    return this.ctx.sampleRate;
  }

  /** Браузер разрешает звук только после действия пользователя. */
  resume() {
    return this.ctx.resume();
  }

  play(data: Float32Array<ArrayBuffer>, loop: boolean) {
    const now = this.ctx.currentTime;
    const buffer = this.ctx.createBuffer(1, data.length, this.ctx.sampleRate);
    buffer.copyToChannel(data, 0);
    const previous = this.current;
    // Сменили датчик во время повтора: фраза продолжается с того же места
    const offset = loop && previous?.source.loop ? (now - previous.started) % buffer.duration : 0;
    this.stop();
    const source = new AudioBufferSourceNode(this.ctx, { buffer, loop });
    const fade = new GainNode(this.ctx, { gain: previous ? 0 : 1 });
    fade.gain.setValueAtTime(fade.gain.value, now);
    fade.gain.linearRampToValueAtTime(1, now + 0.02);
    source.connect(fade).connect(this.tone);
    source.start(now, offset);
    this.current = { source, fade, started: now - offset };
  }

  /** Гасит звук за 20 мс, чтобы не щёлкал. */
  stop() {
    if (!this.current) return;
    const { source, fade } = this.current;
    const now = this.ctx.currentTime;
    fade.gain.cancelScheduledValues(now);
    fade.gain.setValueAtTime(fade.gain.value, now);
    fade.gain.linearRampToValueAtTime(0, now + 0.02);
    source.onended = () => fade.disconnect();
    source.stop(now + 0.02);
    this.current = null;
  }

  /**
   * Живая гитара идёт прямо в цепочку, мимо ручек виртуальной гитары. Обработка браузера
   * выключена: она принимает гитару за шум и эхо.
   */
  async startInput(deviceId?: string) {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        deviceId: deviceId ? { exact: deviceId } : undefined,
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
      },
    });
    this.stopInput();
    // Пока ждали разрешения, страницу могли закрыть: микрофон не держим
    if (this.closed) return stream.getTracks().forEach((track) => track.stop());
    const source = new MediaStreamAudioSourceNode(this.ctx, { mediaStream: stream });
    source.connect(this.input);
    this.live = { stream, source };
  }

  stopInput() {
    this.live?.source.disconnect();
    this.live?.stream.getTracks().forEach((track) => track.stop());
    this.live = null;
  }

  /** Пиковый уровень на выходе в дБ, не ниже -60. */
  peak(): number {
    this.analyser.getFloatTimeDomainData(this.samples);
    const max = this.samples.reduce((m, value) => Math.max(m, Math.abs(value)), 0);
    return Math.max(-60, 20 * Math.log10(max || dbToGain(-60)));
  }

  close() {
    this.closed = true;
    this.stop();
    this.stopInput();
    for (const effect of this.effects) effect.stop?.();
    void this.ctx.close();
  }
}
