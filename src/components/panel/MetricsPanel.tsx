"use client";

import type { ProfileId } from "@/lib/types";
import { useIraStore } from "@/store/useIraStore";

function Big({ children }: { children: React.ReactNode }) {
  return <div className="tnum text-2xl leading-none text-text-primary">{children}</div>;
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border border-border-subtle bg-elevated px-3 py-2">
      <div className="mb-1 text-[10px] uppercase tracking-widest text-text-muted">
        {title}
      </div>
      {children}
    </div>
  );
}

export function MetricsPanel() {
  const snapshot = useIraStore((s) => s.snapshot);
  if (!snapshot) return null;
  const m = snapshot.metrics;

  const deltas = Object.values(m.ablation_delta);
  const divergeWith = deltas.filter((d) => d.route_with_dna !== "A").length;
  const divergeWithout = deltas.filter((d) => d.route_without_dna !== "A").length;
  // Live divergence: how many profiles are currently OFF the fastest route.
  // With Road DNA disabled this collapses to 0/3 — that is the pitch, live.
  const divergeNow = snapshot.recommendations.filter((r) => r.route_id !== "A").length;

  const exposure = m.hazard_exposure_by_profile;
  const order: ProfileId[] = ["family", "ev_owner", "commuter"];
  const shortLabel: Record<ProfileId, string> = {
    family: "fam",
    ev_owner: "ev",
    commuter: "cmtr",
  };

  return (
    <div className="grid grid-cols-2 gap-2">
      <div className="col-span-2 border border-accent bg-elevated px-3 py-2">
        <div className="mb-1 text-[10px] uppercase tracking-widest text-accent">
          ablation Δ
        </div>
        <Big>
          {divergeNow}/3{" "}
          <span className="text-sm text-text-secondary">profiles diverged</span>
        </Big>
        <div className="tnum mt-1 text-[11px] text-text-muted">
          Road DNA on → {divergeWith}/3 · off → {divergeWithout}/3
        </div>
      </div>

      <Block title="hazard exposure">
        <div className="flex gap-3">
          {order.map((p) => (
            <div key={p} className="flex flex-col">
              <span className="text-[10px] text-text-muted">{shortLabel[p]}</span>
              <span className="tnum text-lg text-text-primary">{exposure[p] ?? 0}</span>
            </div>
          ))}
        </div>
      </Block>

      <Block title="mean confirm latency">
        <Big>{m.mean_confirmation_latency_ticks.toFixed(1)}</Big>
        <span className="text-[10px] text-text-muted">ticks</span>
      </Block>

      <Block title="false-confirm rate">
        <Big>{(m.false_confirm_rate * 100).toFixed(1)}%</Big>
      </Block>

      <Block title="noise level">
        <Big>{(m.noise_level * 100).toFixed(0)}%</Big>
        <span className="text-[10px] text-text-muted">per vehicle / tick</span>
      </Block>
    </div>
  );
}
