// Фурнитура гитары для рисунка. Всё своё: без логотипов и чужой графики.
import type { Pickup, Slot } from "@/lib/guitar/catalog";

export type Metal = "chrome" | "nickel" | "gold" | "black";

export const METAL: Record<Metal, { fill: string; dark: string; light: string }> = {
  chrome: { fill: "#c7ccd2", dark: "#5d636b", light: "#f4f7fa" },
  nickel: { fill: "#c9c3b4", dark: "#6a6456", light: "#f1ede0" },
  gold: { fill: "#d4af4f", dark: "#7a5c14", light: "#f7e3a1" },
  black: { fill: "#26272a", dark: "#050506", light: "#6b6e74" },
};

/** Геометрия: порожек, окончание грифа, сёдла. */
export const NUT_Y = 70;
export const SADDLE_Y = 452;
export const PICKUP_Y: Record<Slot, number> = { neck: 370, middle: 396, bridge: 422 };

/** Положение струны i (0 — шестая) на высоте y. */
export const stringX = (i: number, y: number) => {
  const t = Math.min(1, Math.max(0, (y - NUT_Y) / (SADDLE_Y - NUT_Y)));
  return 112.5 + i * 3 + (105 + i * 6 - (112.5 + i * 3)) * t;
};

export const fretY = (n: number) => NUT_Y + (SADDLE_Y - NUT_Y) * (1 - 2 ** (-n / 12));

export function Screw({ x, y, r = 1.5 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#cfd3d8" stroke="#4a4e54" strokeWidth="0.5" />
      <path
        d={`M${x - r * 0.6} ${y + r * 0.6}l${r * 1.2} ${-r * 1.2}`}
        stroke="#4a4e54"
        strokeWidth="0.5"
      />
    </g>
  );
}

export type KnobStyle = "speed" | "witch" | "strat" | "dome" | "black" | "arrow";

/** Ручка: насечка по кругу и метка, повёрнутая на выбранное значение. */
export function GuitarKnob({
  x,
  y,
  r = 8,
  value,
  style,
  metal,
}: {
  x: number;
  y: number;
  r?: number;
  value: number;
  style: KnobStyle;
  metal: Metal;
}) {
  const m = METAL[metal];
  const skirt = {
    speed: "#c98a1c",
    witch: "#1a1a1c",
    strat: "#f3efe2",
    dome: m.fill,
    black: "#161618",
    arrow: m.fill,
  }[style];
  const cap = {
    speed: "#e8ad36",
    witch: m.fill,
    strat: "#fbf8ee",
    dome: m.light,
    black: "#2a2a2e",
    arrow: m.light,
  }[style];
  const mark = style === "black" || style === "witch" ? "#f2f2f2" : "#26221a";
  return (
    <g>
      <circle cx={x + 1} cy={y + 1.8} r={r} fill="#000" opacity="0.35" />
      <circle cx={x} cy={y} r={r} fill={skirt} stroke="#141210" strokeWidth="0.8" />
      {/* Накатка по ободу */}
      <circle
        cx={x}
        cy={y}
        r={r - 1}
        fill="none"
        stroke="#000"
        strokeOpacity="0.35"
        strokeWidth="1.6"
        strokeDasharray="0.7 1"
      />
      <circle
        cx={x}
        cy={y}
        r={r * 0.62}
        fill={cap}
        stroke="#000"
        strokeOpacity="0.3"
        strokeWidth="0.6"
      />
      <line
        x1={x}
        y1={y - r * 0.15}
        x2={x}
        y2={y - r * 0.92}
        stroke={mark}
        strokeWidth="1.2"
        strokeLinecap="round"
        transform={`rotate(${-135 + value * 2.7} ${x} ${y})`}
      />
    </g>
  );
}

/** Тумблер на 3 положения. tilt: -1 к неку, 0 середина, 1 к бриджу. */
export function Toggle({
  x,
  y,
  tilt,
  ring,
}: {
  x: number;
  y: number;
  tilt: number;
  ring?: string;
}) {
  return (
    <g data-switch={tilt}>
      {ring && <circle cx={x} cy={y} r="9" fill={ring} stroke="#4b3f28" strokeWidth="0.6" />}
      <circle cx={x} cy={y} r="4.5" fill="#c7ccd2" stroke="#4a4e54" />
      <line
        x1={x}
        y1={y}
        x2={x}
        y2={y + tilt * 8}
        stroke="#9aa0a8"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx={x} cy={y + tilt * 8} r="2.8" fill="#f4efe0" stroke="#5a5446" strokeWidth="0.6" />
    </g>
  );
}

/** Ножевой переключатель в прорези. t: 0 — позиция у бриджа, 1 — у нека. */
export function Blade({
  x,
  y,
  angle,
  t,
  tip,
}: {
  x: number;
  y: number;
  angle: number;
  t: number;
  tip: string;
}) {
  const offset = 8 - t * 16;
  return (
    <g data-switch={t} transform={`rotate(${angle} ${x} ${y})`}>
      <rect x={x - 1.3} y={y - 12} width="2.6" height="24" rx="1.3" fill="#17181a" />
      <Screw x={x} y={y - 16} r={1.3} />
      <Screw x={x} y={y + 16} r={1.3} />
      <line x1={x} y1={y + offset} x2={x + 6} y2={y + offset} stroke="#b9bec5" strokeWidth="1.8" />
      <rect
        x={x + 4}
        y={y + offset - 2.6}
        width="7"
        height="5.2"
        rx="2.4"
        fill={tip}
        stroke="#222"
        strokeWidth="0.6"
      />
    </g>
  );
}

export function StrapButton({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r="3.6" fill="#c7ccd2" stroke="#4a4e54" />
      <circle cx={x} cy={y} r="1.2" fill="#4a4e54" />
    </g>
  );
}

/* ---------- Звукосниматели ---------- */

const row = (y: number, r: number, fill: string, slot = false) =>
  Array.from({ length: 6 }, (_, i) => (
    <g key={i}>
      <circle cx={105 + i * 6} cy={y} r={r} fill={fill} stroke="#2b2b2b" strokeWidth="0.4" />
      {slot && (
        <line
          x1={105 + i * 6 - r * 0.8}
          x2={105 + i * 6 + r * 0.8}
          y1={y}
          y2={y}
          stroke="#333"
          strokeWidth="0.5"
        />
      )}
    </g>
  ));

function Humbucker({ pickup, y }: { pickup: Pickup; y: number }) {
  if (pickup.active) {
    // Активный: сплошной чёрный корпус без видимых сердечников
    return (
      <>
        <rect x="99" y={y - 12} width="42" height="24" rx="3" fill="#121214" stroke="#000" />
        <rect
          x="101"
          y={y - 10}
          width="38"
          height="20"
          rx="2"
          fill="none"
          stroke="#3b3b40"
          strokeWidth="0.7"
        />
        <path d={`M103 ${y - 8}h30`} stroke="#fff" strokeOpacity="0.14" strokeWidth="2" />
      </>
    );
  }
  if (pickup.brand === "Gibson") {
    // Никелевая крышка с одним рядом винтов
    return (
      <>
        <rect x="99.5" y={y - 11.5} width="41" height="23" rx="3" fill="#cfc9b8" stroke="#6a6456" />
        <path
          d={`M102 ${y - 8}h36`}
          stroke="#fff"
          strokeOpacity="0.55"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {row(y + 5, 2, "#b0a995", true)}
      </>
    );
  }
  if (pickup.brand === "Gretsch") {
    return (
      <>
        <rect
          x="99.5"
          y={y - 11}
          width="41"
          height="22"
          rx="6"
          fill="url(#metal-gold)"
          stroke="#7a5c14"
        />
        <rect x="102" y={y - 2} width="36" height="4" rx="2" fill="#2a2113" />
        {row(y - 6, 1.6, "#8a6a1c", true)}
        {row(y + 6, 1.6, "#8a6a1c", true)}
      </>
    );
  }
  // Открытые катушки: кремовая и чёрная («зебра») у DiMarzio, чёрные у Seymour Duncan
  const zebra = pickup.brand === "DiMarzio";
  return (
    <>
      <rect
        x="99.5"
        y={y - 11.5}
        width="41"
        height="11.5"
        rx="4"
        fill={zebra ? "#e8dfc4" : "#18181a"}
        stroke="#000"
      />
      <rect x="99.5" y={y} width="41" height="11.5" rx="4" fill="#18181a" stroke="#000" />
      {row(y - 5.7, 2, "#c7ccd2", true)}
      {row(y + 5.7, 1.8, "#9aa0a8")}
    </>
  );
}

function Single({ pickup, y, cover }: { pickup: Pickup; y: number; cover: string }) {
  const black = pickup.active || cover === "#151517";
  return (
    <>
      <rect
        x="96"
        y={y - 7}
        width="48"
        height="14"
        rx="7"
        fill={black ? "#151517" : cover}
        stroke="#222"
        strokeWidth="0.8"
      />
      {!pickup.active && row(y, 2.1, "#8d9096")}
      <Screw x={99} y={y} r={1.2} />
      <Screw x={141} y={y} r={1.2} />
    </>
  );
}

function P90({ y }: { y: number }) {
  return (
    <>
      <rect x="96" y={y - 12} width="48" height="24" rx="6" fill="#e9dcc0" stroke="#7a6b47" />
      <path
        d={`M100 ${y - 9}h40`}
        stroke="#fff"
        strokeOpacity="0.6"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {row(y, 2.3, "#a9adb3", true)}
      <Screw x={99.5} y={y - 7} r={1.3} />
      <Screw x={140.5} y={y + 7} r={1.3} />
    </>
  );
}

/** on: 0 — выключен, 1 — целиком, 2 — одна катушка. */
export function PickupArt({
  pickup,
  slot,
  on,
  ring,
  cover,
  slant,
}: {
  pickup: Pickup;
  slot: Slot;
  on: number;
  /** Цвет рамки хамбакера; без неё датчик посажен в накладку. */
  ring?: string;
  /** Цвет крышки сингла. */
  cover: string;
  slant?: boolean;
}) {
  const y = PICKUP_Y[slot];
  const half = pickup.kind === "single" ? 7 : 12;
  const glow = { filter: "drop-shadow(0 0 4px var(--accent))" };
  return (
    <g data-pickup={slot} data-on={on} transform={slant ? `rotate(-9 120 ${y})` : undefined}>
      {ring && pickup.kind === "humbucker" && (
        <>
          <rect x="94" y={y - 15} width="52" height="30" rx="3" fill={ring} stroke="#00000055" />
          <Screw x={97} y={y} r={1.3} />
          <Screw x={143} y={y} r={1.3} />
        </>
      )}
      {pickup.kind === "humbucker" && <Humbucker pickup={pickup} y={y} />}
      {pickup.kind === "single" && <Single pickup={pickup} y={y} cover={cover} />}
      {pickup.kind === "p90" && <P90 y={y} />}
      {on > 0 && (
        <rect
          x={pickup.kind === "humbucker" ? 98 : 95}
          // При отсечке горит катушка, что ближе к середине корпуса
          y={on === 2 ? (slot === "bridge" ? y - half - 1 : y) : y - half - 1}
          width={pickup.kind === "humbucker" ? 44 : 50}
          height={on === 2 ? half + 1 : half * 2 + 2}
          rx={pickup.kind === "single" ? 8 : 5}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="1.8"
          style={glow}
        />
      )}
    </g>
  );
}

/* ---------- Бриджи ---------- */

export type BridgeKind = "tom" | "strat" | "tele" | "offset" | "floyd" | "prs" | "vee" | "bigsby";

const saddles = (
  y: number,
  m: { fill: string; dark: string; light: string },
  stagger: number[] = [],
) =>
  Array.from({ length: 6 }, (_, i) => (
    <rect
      key={i}
      x={105 + i * 6 - 2.4}
      y={y - 4 + (stagger[i] ?? 0)}
      width="4.8"
      height="8"
      rx="1.2"
      fill={m.light}
      stroke={m.dark}
      strokeWidth="0.6"
    />
  ));

/** Рычаг вибрато. */
const arm = (x: number, y: number, m: { fill: string; dark: string }) => (
  <g>
    <path
      d={`M${x} ${y}c9 7 12 22 13 42`}
      fill="none"
      stroke="#000"
      strokeOpacity="0.3"
      strokeWidth="3.4"
      transform="translate(1.5 2)"
    />
    <path
      d={`M${x} ${y}c9 7 12 22 13 42`}
      fill="none"
      stroke={m.fill}
      strokeWidth="3"
      strokeLinecap="round"
    />
    <ellipse
      cx={x + 13}
      cy={y + 43}
      rx="2.6"
      ry="4.2"
      fill="#f1ece0"
      stroke={m.dark}
      transform={`rotate(-6 ${x + 13} ${y + 43})`}
    />
    <circle cx={x} cy={y} r="2.8" fill={m.fill} stroke={m.dark} />
  </g>
);

export function Bridge({ kind, metal }: { kind: BridgeKind; metal: Metal }) {
  const m = METAL[metal];
  const plate = { fill: `url(#metal-${metal})`, stroke: m.dark, strokeWidth: 0.8 };
  const y = SADDLE_Y;

  switch (kind) {
    case "tom":
    case "bigsby":
      return (
        <g>
          <rect x="98" y={y - 5.5} width="44" height="11" rx="5.5" {...plate} />
          {saddles(y, m, [1, 0, -1, 1, 0, -1])}
          <circle cx="97" cy={y} r="3.4" {...plate} />
          <circle cx="143" cy={y} r="3.4" {...plate} />
          {kind === "tom" ? (
            <>
              <rect x="97" y={y + 17} width="46" height="10" rx="5" {...plate} />
              <circle cx="97" cy={y + 22} r="4" {...plate} />
              <circle cx="143" cy={y + 22} r="4" {...plate} />
            </>
          ) : (
            <g>
              <path d={`M94 ${y + 20}H146L134 ${y + 62}H106Z`} {...plate} />
              <path d={`M106 ${y + 34}H134L128 ${y + 52}H112Z`} fill="#00000055" />
              <rect x="96" y={y + 22} width="48" height="9" rx="4.5" {...plate} />
              <Screw x={112} y={y + 57} />
              <Screw x={128} y={y + 57} />
              {arm(142, y + 26, m)}
            </g>
          )}
        </g>
      );
    case "strat":
    case "prs":
      return (
        <g>
          <rect
            x="98"
            y={y - 9}
            width="44"
            height={kind === "prs" ? 24 : 27}
            rx={kind === "prs" ? 8 : 2}
            {...plate}
          />
          {Array.from({ length: 6 }, (_, i) => (
            <Screw key={i} x={105 + i * 6} y={y - 7} r={1.1} />
          ))}
          {saddles(y + 1, m, [2, 1, 0, 1, 0, -1])}
          {Array.from({ length: 6 }, (_, i) => (
            <circle key={i} cx={105 + i * 6} cy={y + 11} r="1.3" fill={m.dark} />
          ))}
          {arm(143, y + 10, m)}
        </g>
      );
    case "tele":
      return (
        <g>
          {/* Пластина охватывает и бриджевый датчик */}
          <path d={`M93 ${y - 46}H147V${y + 14}Q120 ${y + 20} 93 ${y + 14}Z`} {...plate} />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect
                x={102 + i * 12.2}
                y={y - 3}
                width="11.6"
                height="9"
                rx="4.5"
                fill="url(#metal-gold)"
                stroke="#7a5c14"
                strokeWidth="0.6"
              />
              <rect x={106.5 + i * 12.2} y={y + 7} width="2.4" height="8" fill="#9aa0a8" />
              <Screw x={107.7 + i * 12.2} y={y + 15.5} />
            </g>
          ))}
          <Screw x={97} y={y - 41} />
          <Screw x={143} y={y - 41} />
          <Screw x={97} y={y + 11} />
          <Screw x={143} y={y + 11} />
        </g>
      );
    case "offset":
      return (
        <g>
          <rect x="99" y={y - 5} width="42" height="10" rx="3" {...plate} />
          {saddles(y, m)}
          <rect x="94" y={y + 18} width="52" height="34" rx="4" {...plate} />
          <rect x="102" y={y + 24} width="36" height="6" rx="3" fill="#00000066" />
          {Array.from({ length: 6 }, (_, i) => (
            <circle key={i} cx={105 + i * 6} cy={y + 27} r="1.4" fill={m.light} />
          ))}
          <Screw x={98} y={y + 48} />
          <Screw x={142} y={y + 48} />
          {arm(139, y + 40, m)}
        </g>
      );
    case "floyd":
      return (
        <g>
          <path d={`M94 ${y - 8}H146V${y + 24}H94Z`} fill="#0b0b0c" />
          <rect x="97" y={y - 7} width="46" height="24" rx="4" {...plate} />
          {saddles(y - 1, m)}
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i}>
              <rect
                x={105 + i * 6 - 1.6}
                y={y + 8}
                width="3.2"
                height="10"
                fill={m.fill}
                stroke={m.dark}
                strokeWidth="0.4"
              />
              <circle
                cx={105 + i * 6}
                cy={y + 19}
                r="2.4"
                fill={m.light}
                stroke={m.dark}
                strokeWidth="0.5"
              />
            </g>
          ))}
          <circle cx="97" cy={y - 2} r="3.4" {...plate} />
          <circle cx="143" cy={y - 2} r="3.4" {...plate} />
          {arm(143, y + 8, m)}
        </g>
      );
    case "vee":
      return (
        <g>
          <rect x="98" y={y - 5.5} width="44" height="11" rx="5.5" {...plate} />
          {saddles(y, m, [1, 0, -1, 1, 0, -1])}
          <circle cx="97" cy={y} r="3.4" {...plate} />
          <circle cx="143" cy={y} r="3.4" {...plate} />
          <path
            d={`M96 ${y + 12}L120 ${y + 34}L144 ${y + 12}L139 ${y + 9}L120 ${y + 24}L101 ${y + 9}Z`}
            {...plate}
          />
          <Screw x={120} y={y + 29} />
        </g>
      );
  }
}
