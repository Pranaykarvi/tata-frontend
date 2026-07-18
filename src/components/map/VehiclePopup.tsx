"use client";

import type {
  EgoVehicleView,
  FleetVehicleView,
  RouteId,
  VehicleView,
} from "@/lib/types";
import { useIraStore } from "@/store/useIraStore";

function routeStyle(route: RouteId): React.CSSProperties {
  return { color: `var(--route-${route.toLowerCase()})` };
}

function EgoPanel({ v }: { v: EgoVehicleView }) {
  const rec = useIraStore((s) =>
    s.snapshot?.recommendations.find((r) => r.profile_id === v.profile_id)
  );
  const chargers = useIraStore((s) => s.network?.chargers);

  const routeId = rec?.route_id ?? v.route_id;
  const best = chargers
    ?.filter((c) => c.route_id === routeId)
    .sort((a, b) => b.reliability - a.reliability)[0];

  return (
    <div className="tnum flex flex-col gap-1" style={{ minWidth: 210 }}>
      <div className="flex items-center justify-between">
        <span style={{ fontWeight: 700 }}>{v.model} · your car</span>
        <span
          className="border border-border-strong px-1.5 text-[11px] font-semibold uppercase"
          style={routeStyle(routeId)}
        >
          {rec?.route_name ?? `Route ${routeId}`}
        </span>
      </div>
      {rec && <div>ETA {rec.eta_minutes.toFixed(0)} min</div>}

      {v.profile_id === "ev_owner" && (
        <>
          <div>battery {Math.round(v.status.battery_pct ?? 0)}%</div>
          {best && (
            <div>
              charger target: {best.name} · {Math.round(best.reliability * 100)}%
              reliable
            </div>
          )}
          <div style={{ color: "var(--accent-bright)" }}>range-first routing</div>
        </>
      )}
      {v.profile_id === "family" && (
        <div style={{ color: "var(--accent-bright)" }}>
          4 on board · comfort/safety-first routing
        </div>
      )}
      {v.profile_id === "commuter" && (
        <div style={{ color: "var(--accent-bright)" }}>
          speed-first · tolerating rough patches
        </div>
      )}

      {rec && rec.reasons.length > 0 && (
        <div className="border-t border-border-subtle pt-1 text-text-secondary">
          why: {rec.reasons[0]}
        </div>
      )}
    </div>
  );
}

function FleetPanel({ v }: { v: FleetVehicleView }) {
  const sharing = v.contributing.condition ?? "nominal road data";
  return (
    <div className="tnum flex flex-col gap-1" style={{ minWidth: 220 }}>
      <div
        className="text-[11px] font-bold uppercase tracking-widest"
        style={{ color: "var(--fleet-anon)" }}
      >
        Anonymous fleet vehicle
      </div>
      <div>
        <span className="text-text-muted">SHARING: </span>
        {sharing} on {v.contributing.segment_id}
      </div>
      <div className="text-text-muted">
        NOT SHARED: identity · plate · face · origin · destination · trip history
      </div>
      <div
        className="border-t border-border-subtle pt-1 text-[10px] leading-snug"
        style={{ color: "var(--text-secondary)" }}
      >
        Consensus needs 3 independent vehicles — no single car is trusted.
      </div>
    </div>
  );
}

export function VehiclePopup({ vehicle }: { vehicle: VehicleView }) {
  return vehicle.kind === "ego" ? (
    <EgoPanel v={vehicle} />
  ) : (
    <FleetPanel v={vehicle} />
  );
}
