"use client";

import { PROFILE_META, PROFILE_ORDER } from "@/lib/profileMeta";
import type { ProfileId, Recommendation, RouteId } from "@/lib/types";
import { useIraStore } from "@/store/useIraStore";

function stateVar(value: number): string {
  if (value >= 75) return "var(--state-healthy)";
  if (value >= 50) return "var(--state-degraded)";
  return "var(--state-hazard)";
}

function ScoreBar({ label, value }: { label: string; value: number }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="flex items-center gap-2">
      <span className="w-14 text-[10px] uppercase tracking-wider text-text-muted">
        {label}
      </span>
      <div className="h-1.5 flex-1 bg-void">
        <div
          className="h-full transition-all duration-300"
          style={{ width: `${pct}%`, background: stateVar(pct) }}
        />
      </div>
      <span className="tnum w-7 text-right text-[10px] text-text-secondary">
        {Math.round(value)}
      </span>
    </div>
  );
}

function routeStyle(route: RouteId): React.CSSProperties {
  return { color: `var(--route-${route.toLowerCase()})` };
}

function Card({
  rec,
  prevRoute,
  dnaOffRoute,
}: {
  rec: Recommendation;
  prevRoute: RouteId | undefined;
  dnaOffRoute: RouteId | undefined;
}) {
  const selected = useIraStore((s) => s.selectedProfileId);
  const selectProfile = useIraStore((s) => s.selectProfile);
  const meta = PROFILE_META[rec.profile_id];
  const isSelected = selected === rec.profile_id;
  const rerouted = prevRoute !== undefined && prevRoute !== rec.route_id;

  return (
    <button
      onClick={() => selectProfile(rec.profile_id)}
      className={`w-full border bg-elevated p-3 text-left transition-colors ${
        isSelected ? "border-accent" : "border-border-subtle hover:border-border-strong"
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="text-sm text-text-primary">{meta.name}</div>
          <div className="text-[11px] text-text-muted">{meta.detail}</div>
        </div>
        <div className="flex flex-col items-end">
          <span
            className="border border-border-strong px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider"
            style={routeStyle(rec.route_id)}
          >
            {rec.route_name}
          </span>
          <span className="tnum mt-1 text-[11px] text-text-secondary">
            ETA {rec.eta_minutes.toFixed(0)} min
          </span>
        </div>
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {rerouted && (
          <span className="border border-degraded px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-degraded">
            rerouted from {prevRoute}
          </span>
        )}
        {dnaOffRoute && (
          <span className="border border-border-subtle px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-text-muted">
            DNA off → {dnaOffRoute}
          </span>
        )}
      </div>

      <ul className="mt-2 flex flex-col gap-0.5">
        {rec.reasons.map((r, i) => (
          <li key={i} className="text-[11px] leading-snug text-text-secondary">
            › {r}
          </li>
        ))}
      </ul>

      <div className="mt-2 flex flex-col gap-1">
        <ScoreBar label="Comfort" value={rec.scores.comfort} />
        <ScoreBar label="Safety" value={rec.scores.safety} />
        <ScoreBar label="EV" value={rec.scores.ev_efficiency} />
        {/* Flood inverted so a full bar always means good. */}
        <ScoreBar label="Flood" value={100 - rec.scores.flood_risk} />
      </div>
    </button>
  );
}

export function ProfileCards() {
  const snapshot = useIraStore((s) => s.snapshot);
  const prevSnapshot = useIraStore((s) => s.prevSnapshot);
  if (!snapshot) return null;

  const prevByProfile = new Map<ProfileId, RouteId>();
  prevSnapshot?.recommendations.forEach((r) => prevByProfile.set(r.profile_id, r.route_id));

  return (
    <div className="flex flex-col gap-2">
      {PROFILE_ORDER.map((pid) => {
        const rec = snapshot.recommendations.find((r) => r.profile_id === pid);
        if (!rec) return null;
        const delta = snapshot.metrics.ablation_delta[pid];
        return (
          <Card
            key={pid}
            rec={rec}
            prevRoute={prevByProfile.get(pid)}
            dnaOffRoute={delta?.route_without_dna}
          />
        );
      })}
    </div>
  );
}
