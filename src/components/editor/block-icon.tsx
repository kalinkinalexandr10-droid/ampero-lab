import type { BlockType } from "@/lib/simulator/catalog";

// Свои простые значки, не копии значков Hotone
const paths: Record<BlockType, string> = {
  DYN: "M3 19C9 19 10 7 21 6M3 6v13h18",
  DRV: "M3 12l3-6 4 12 4-12 4 12 3-6",
  AMP: "M3 6h18v12H3zM3 10h18M7 14h.5M11 14h.5M15 14h.5",
  CAB: "M5 3h14v18H5zM12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 12h.5",
  EQ: "M6 4v16M12 4v16M18 4v16M4 9h4M10 15h4M16 8h4",
  MOD: "M3 12c3-9 6-9 9 0s6 9 9 0",
  DLY: "M9 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM15 6a6 6 0 0 1 0 12",
  RVB: "M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8",
  VOL: "M4 17h16L4 9zM4 20h16",
};

export function BlockIcon({ type }: { type: BlockType }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-7"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[type]} />
    </svg>
  );
}

export const blockColor = (type: BlockType) => `var(--block-${type.toLowerCase()})`;
