"use client";

import type { HazardKind } from "@/lib/types";
import { useIraStore } from "@/store/useIraStore";

const HAZARD_KINDS: { kind: HazardKind; label: string }[] = [
  { kind: "waterlogging", label: "Waterlog" },
  { kind: "pothole_cluster", label: "Pothole" },
  { kind: "blind_curve", label: "Blind curve" },
  { kind: "loose_gravel", label: "Gravel" },
];

// Placing a hazard is a MAP action, so its controls float on the map rather than
// hiding in the sidebar.
export function MapControls() {
  const send = useIraStore((s) => s.send);
  const placementMode = useIraStore((s) => s.hazardPlacementMode);
  const setPlacement = useIraStore((s) => s.setHazardPlacementMode);
  const noise = useIraStore((s) => s.snapshot?.metrics.noise_level ?? 0.02);

  return (
    <div className="pointer-events-auto absolute bottom-3 left-3 z-[1000] w-[210px] border border-border-subtle bg-panel/90 p-2 backdrop-blur-sm">
      <div className="mb-1 text-[10px] uppercase tracking-widest text-text-muted">
        place hazard (click map)
      </div>
      <div className="grid grid-cols-2 gap-1">
        {HAZARD_KINDS.map((h) => (
          <button
            key={h.kind}
            onClick={() => setPlacement(placementMode === h.kind ? null : h.kind)}
            className={`border px-1.5 py-1 text-[10px] uppercase tracking-wider transition-colors ${
              placementMode === h.kind
                ? "border-accent-bright text-accent-bright"
                : "border-border-strong text-text-secondary hover:border-accent-bright"
            }`}
          >
            {h.label}
          </button>
        ))}
      </div>
      <button
        onClick={() => send({ cmd: "clear_hazards" })}
        className="mt-1 w-full border border-border-strong px-1.5 py-1 text-[10px] uppercase tracking-wider text-text-secondary transition-colors hover:border-hazard hover:text-text-primary"
      >
        Clear hazards
      </button>
      <label className="mt-2 flex flex-col gap-1">
        <span className="flex justify-between text-[10px] uppercase tracking-widest text-text-muted">
          <span>sensor noise</span>
          <span className="tnum text-text-secondary">{(noise * 100).toFixed(0)}%</span>
        </span>
        <input
          type="range"
          min={0.0}
          max={0.2}
          step={0.01}
          value={noise}
          onChange={(e) => send({ cmd: "noise", value: Number(e.target.value) })}
          className="accent-[var(--accent-bright)]"
        />
      </label>
    </div>
  );
}
