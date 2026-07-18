"use client";

import { ConsensusLog } from "@/components/panel/ConsensusLog";
import { DemoScript } from "@/components/panel/DemoScript";
import { FleetStats } from "@/components/panel/FleetStats";
import { MetricsPanel } from "@/components/panel/MetricsPanel";
import { ProfileCards } from "@/components/panel/ProfileCards";
import { Section } from "@/components/panel/Section";
import { useIraStore } from "@/store/useIraStore";

export function Sidebar() {
  const snapshot = useIraStore((s) => s.snapshot);

  if (!snapshot) {
    return (
      <div className="p-4 text-text-muted">connecting to fleet telemetry…</div>
    );
  }

  return (
    <div className="flex flex-col gap-3 p-3">
      <Section title="driver recommendations" defaultOpen>
        <ProfileCards />
      </Section>

      <Section title="proof metrics — the slide" defaultOpen>
        <MetricsPanel />
      </Section>

      <Section title="fleet stats" defaultOpen={false}>
        <FleetStats />
      </Section>

      <Section title="consensus log" defaultOpen={false}>
        <div className="max-h-56 overflow-y-auto">
          <ConsensusLog />
        </div>
      </Section>

      <DemoScript />
    </div>
  );
}
