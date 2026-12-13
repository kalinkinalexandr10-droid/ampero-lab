"use client";

import { Knob } from "@/components/ui/knob";
import { Switch } from "@/components/ui/switch";
import { findModel, isShown, type Param, type ParamValue } from "@/lib/simulator/catalog";
import { type Block, type SimAction } from "@/lib/simulator/state";

import { blockColor } from "./block-icon";
import { tour } from "./tour";

interface ParamsProps {
  block: Block;
  dispatch: (action: SimAction) => void;
  highlight: string | null;
}

export function Params({ block, dispatch, highlight }: ParamsProps) {
  const model = findModel(block.model);
  const color = blockColor(model.type);
  const set = (param: string) => (value: ParamValue) => dispatch({ type: "param", param, value });
  const reset = (param: string) => () => dispatch({ type: "reset", param });

  function control(param: Param) {
    const value = block.values[param.id];
    switch (param.kind) {
      case "knob":
        return (
          <Knob
            label={param.label}
            value={value as number}
            min={param.min}
            max={param.max}
            step={param.step}
            unit={param.unit}
            off={param.off}
            color={color}
            onChange={set(param.id)}
            onReset={reset(param.id)}
          />
        );
      case "slider":
        return (
          <label className="flex w-12 flex-col items-center gap-2 text-center">
            <span className="text-sm tabular-nums">{value as number}</span>
            <input
              type="range"
              min={param.min}
              max={param.max}
              step={param.step}
              value={value as number}
              onChange={(event) => set(param.id)(Number(event.target.value))}
              onDoubleClick={reset(param.id)}
              style={{ accentColor: color }}
              className="h-32 [direction:rtl] [writing-mode:vertical-lr]"
            />
            <span className="text-xs text-muted">{param.label}</span>
          </label>
        );
      case "toggle":
        return <Switch label={param.label} checked={value as boolean} onChange={set(param.id)} />;
      case "select":
        return (
          <label className="flex flex-col items-center gap-2">
            <span className="text-xs text-muted">{param.label}</span>
            <select
              value={value as string}
              onChange={(event) => set(param.id)(event.target.value)}
              className="rounded-lg border border-border bg-surface px-2 py-1.5 text-sm"
            >
              {param.options.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
        );
    }
  }

  return (
    <div className="flex flex-wrap items-end gap-3">
      {model.params
        .filter((param) => isShown(param, block.values))
        .map((param) => (
          <div
            key={`${model.id}-${param.id}`}
            {...tour(`param:${param.id}`, highlight)}
            className="rounded-lg p-1"
          >
            {control(param)}
          </div>
        ))}
    </div>
  );
}
