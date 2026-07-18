"use client";

import { useIraStore } from "@/store/useIraStore";

export function ConsensusLog() {
  const confirmations = useIraStore((s) => s.snapshot?.confirmations);
  if (!confirmations) return null;

  const rows = [...confirmations].reverse().slice(0, 8); // newest first, cap 8

  return (
    <div className="border border-border-subtle bg-elevated">
      <div className="flex flex-col">
        {rows.length === 0 && (
          <div className="px-3 py-2 text-[11px] text-text-muted">
            no consensus yet — fleet still gathering
          </div>
        )}
        {rows.map((c) => (
          <div
            key={`${c.segment_id}-${c.tick}`}
            className="flex items-center justify-between border-b border-border-subtle/50 px-3 py-1.5 last:border-b-0"
            style={{ animation: "fadein 400ms ease" }}
          >
            <div className="flex flex-col">
              <span className="text-[11px] text-text-primary">{c.label}</span>
              <span className="tnum text-[10px] text-text-muted">{c.segment_id}</span>
            </div>
            <div className="tnum flex items-center gap-3 text-[10px] text-text-secondary">
              <span>{c.reporter_count} veh</span>
              <span>{Math.round(c.confidence * 100)}%</span>
              <span className="text-text-muted">t{c.tick}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
