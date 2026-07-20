"use client";

import { useIraStore } from "@/store/useIraStore";
import type { ConnectionStatus } from "@/lib/types";

const LABEL: Record<ConnectionStatus, string> = {
  connecting: "waking server",
  live: "live",
  reconnecting: "reconnecting",
  closed: "offline",
};

const DOT: Record<ConnectionStatus, string> = {
  connecting: "var(--state-degraded)",
  live: "var(--state-healthy)",
  reconnecting: "var(--state-degraded)",
  closed: "var(--state-hazard)",
};

export function ConnectionPill() {
  const status = useIraStore((s) => s.connectionStatus);
  return (
    <div className="flex items-center gap-2 border border-border-subtle bg-elevated px-2.5 py-1">
      <span
        className="inline-block h-2 w-2 rounded-full"
        style={{ background: DOT[status] }}
      />
      <span className="text-[11px] uppercase tracking-widest text-text-secondary">
        {LABEL[status]}
      </span>
    </div>
  );
}
