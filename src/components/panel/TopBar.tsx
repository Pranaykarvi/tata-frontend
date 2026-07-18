"use client";

import { ConnectionPill } from "@/components/ConnectionPill";
import { useIraStore } from "@/store/useIraStore";

function TransportBtn({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className="border border-border-strong px-2.5 py-1 text-[11px] uppercase tracking-wider text-text-secondary transition-colors hover:border-accent-bright hover:text-text-primary"
    >
      {children}
    </button>
  );
}

export function TopBar() {
  const snapshot = useIraStore((s) => s.snapshot);
  const send = useIraStore((s) => s.send);

  const tick = snapshot?.tick ?? 0;
  const running = snapshot?.running ?? true;
  const dnaOn = snapshot?.use_road_dna ?? true;
  const interval = snapshot?.speed_interval ?? 0.6;

  return (
    <header className="flex items-center justify-between gap-4 border-b border-border-subtle bg-panel px-4 py-2">
      <div className="flex items-baseline gap-3">
        <h1 className="text-sm font-semibold uppercase tracking-[0.2em] text-text-primary">
          iRA Intelligence Network
        </h1>
        <span className="text-[11px] uppercase tracking-widest text-text-muted">
          Marathahalli → Silk Board
        </span>
      </div>

      <div className="flex items-center gap-3">
        {/* Hero control — governs the whole sim, so it lives up top, not buried. */}
        <button
          onClick={() => send({ cmd: "ablation", value: !dnaOn })}
          className="flex items-center gap-2 border-2 px-3 py-1 transition-colors"
          style={{
            borderColor: dnaOn ? "var(--accent-bright)" : "var(--state-hazard)",
            background: dnaOn ? "color-mix(in srgb, var(--accent-bright) 12%, transparent)" : "color-mix(in srgb, var(--state-hazard) 15%, transparent)",
          }}
        >
          <span className="text-[12px] font-semibold uppercase tracking-widest text-text-primary">
            Road DNA
          </span>
          <span
            className="tnum text-[12px] font-bold uppercase tracking-widest"
            style={{ color: dnaOn ? "var(--accent-bright)" : "var(--state-hazard)" }}
          >
            {dnaOn ? "ON" : "OFF"}
          </span>
        </button>

        <TransportBtn onClick={() => send({ cmd: running ? "pause" : "resume" })}>
          {running ? "Pause" : "Resume"}
        </TransportBtn>
        <TransportBtn onClick={() => send({ cmd: "reset" })}>Reset</TransportBtn>

        <label className="flex items-center gap-2">
          <span className="text-[10px] uppercase tracking-widest text-text-muted">speed</span>
          <input
            type="range"
            min={0.15}
            max={2.0}
            step={0.05}
            value={interval}
            onChange={(e) => send({ cmd: "speed", value: Number(e.target.value) })}
            className="w-20 accent-[var(--accent-bright)]"
          />
          <span className="tnum w-10 text-[10px] text-text-secondary">{interval.toFixed(2)}s</span>
        </label>

        <span className="tnum text-[11px] text-text-secondary">
          tick <span className="text-text-primary">{tick}</span>
        </span>
        <ConnectionPill />
      </div>
    </header>
  );
}
