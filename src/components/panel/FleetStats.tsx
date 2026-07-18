"use client";

import { useIraStore } from "@/store/useIraStore";

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex flex-col border border-border-subtle bg-elevated px-3 py-2">
      <span className="text-[10px] uppercase tracking-widest text-text-muted">
        {label}
      </span>
      <span className="tnum text-lg leading-tight text-text-primary">{value}</span>
      {sub && <span className="tnum text-[10px] text-text-secondary">{sub}</span>}
    </div>
  );
}

export function FleetStats() {
  const snapshot = useIraStore((s) => s.snapshot);
  if (!snapshot) return null;

  const m = snapshot.metrics;
  const confirmed = snapshot.hazards.filter((h) => h.confirmed).length;
  const egoCount = snapshot.vehicles.filter((v) => v.kind === "ego").length;
  const fleetCount = snapshot.vehicles.filter((v) => v.kind === "fleet").length;

  return (
    <div className="grid grid-cols-2 gap-2">
      <Stat label="ego drivers" value={String(egoCount)} />
      <Stat label="anon fleet" value={String(fleetCount)} />
      <Stat label="edge events" value={String(m.edge_events_total)} />
      <Stat label="confirmed hazards" value={String(confirmed)} />
    </div>
  );
}
