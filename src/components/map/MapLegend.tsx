"use client";

const ITEMS: { label: string; varName: string; dashed?: boolean }[] = [
  { label: "healthy", varName: "--route-a" },
  { label: "degraded", varName: "--state-degraded" },
  { label: "confirmed hazard", varName: "--state-hazard", dashed: true },
  { label: "hazard marker", varName: "--state-hazard" },
  { label: "charger", varName: "--state-healthy" },
];

export function MapLegend() {
  return (
    <div className="pointer-events-none absolute bottom-3 right-3 z-[1000] border border-border-subtle bg-panel/90 px-3 py-2">
      <div className="mb-1 text-[10px] uppercase tracking-widest text-text-muted">
        legend
      </div>
      <div className="flex flex-col gap-1">
        {ITEMS.map((it) => (
          <div key={it.label} className="flex items-center gap-2">
            <span
              className="inline-block h-0.5 w-5"
              style={{
                background: it.dashed
                  ? `repeating-linear-gradient(90deg, var(${it.varName}) 0 3px, transparent 3px 6px)`
                  : `var(${it.varName})`,
                height: it.dashed ? "2px" : "3px",
              }}
            />
            <span className="text-[10px] text-text-secondary">{it.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
