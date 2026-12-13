"use client";

import { useState } from "react";

const pedals = [
  { type: "DRV", color: "var(--block-drv)" },
  { type: "MOD", color: "var(--block-mod)" },
  { type: "DLY", color: "var(--block-dly)" },
  { type: "RVB", color: "var(--block-rvb)" },
];

/** Живой макет на главной: педали включаются и выключаются, как в режиме Stomp. */
export function Pedalboard({ labels }: { labels: { title: string; hint: string; clean: string } }) {
  const [on, setOn] = useState<string[]>(["DRV", "RVB"]);
  const chain = pedals.filter((pedal) => on.includes(pedal.type)).map((pedal) => pedal.type);

  return (
    <figure className="panel dots p-4 sm:p-5">
      <figcaption className="label mb-4">{labels.title}</figcaption>
      <div className="device-screen mb-5 rounded-md border border-border bg-bg p-4 text-text">
        <p className="font-mono text-4xl font-bold tracking-wide">A01-1</p>
        <p className="label mt-1 min-h-4">{chain.length ? chain.join(" → ") : labels.clean}</p>
      </div>
      <ul className="grid grid-cols-4 gap-2">
        {pedals.map((pedal) => {
          const active = on.includes(pedal.type);
          return (
            <li key={pedal.type} className="flex flex-col items-center gap-2">
              <span
                aria-hidden="true"
                className="h-1.5 w-8 rounded-full transition-colors duration-150"
                style={{
                  background: active ? pedal.color : "var(--border)",
                  boxShadow: active ? `0 0 10px ${pedal.color}` : "none",
                }}
              />
              <button
                type="button"
                aria-pressed={active}
                aria-label={pedal.type}
                onClick={() =>
                  setOn(active ? on.filter((item) => item !== pedal.type) : [...on, pedal.type])
                }
                className="key size-14 rounded-full p-0"
              >
                <span className="size-7 rounded-full border-2 border-muted" />
              </button>
              <span className="label">{pedal.type}</span>
            </li>
          );
        })}
      </ul>
      <p className="label mt-4">{labels.hint}</p>
    </figure>
  );
}
