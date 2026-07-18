"use client";

import { useEffect, useRef, useState } from "react";

import { useIraStore } from "@/store/useIraStore";

// Flashes a banner each time a NEW fleet consensus is reached.
export function ConfirmationBanner() {
  const confirmations = useIraStore((s) => s.snapshot?.confirmations);
  const routes = useIraStore((s) => s.network?.routes);
  const [text, setText] = useState<string | null>(null);
  const lastKey = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!confirmations || confirmations.length === 0) return;
    const newest = confirmations[confirmations.length - 1];
    const key = `${newest.segment_id}:${newest.tick}`;
    if (lastKey.current === null) {
      lastKey.current = key; // don't flash the historical backlog on first load
      return;
    }
    if (key === lastKey.current) return;
    lastKey.current = key;

    const routeId = newest.segment_id.split("-")[0];
    const routeName = routes?.find((r) => r.id === routeId)?.name ?? `Route ${routeId}`;
    setText(
      `${newest.reporter_count} vehicles confirmed ${newest.label} on ${routeName}`
    );
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setText(null), 3200);
  }, [confirmations, routes]);

  if (!text) return null;

  return (
    <div className="pointer-events-none absolute left-1/2 top-3 z-[1000] -translate-x-1/2 border border-hazard bg-panel/95 px-4 py-1.5">
      <span className="text-[12px] uppercase tracking-wider text-text-primary">
        ⚠ {text}
      </span>
    </div>
  );
}
