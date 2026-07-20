"use client";

import { useEffect, useState } from "react";

import { backendHttpBase } from "@/lib/ws";
import { useIraStore } from "@/store/useIraStore";

/**
 * Full-screen gate while the Render free-tier backend is cold-starting.
 * Pings /api/health in parallel with the WebSocket so the instance wakes ASAP.
 * Hides as soon as we have network geometry (first successful WS payload).
 */
export function BackendWakeOverlay() {
  const network = useIraStore((s) => s.network);
  const status = useIraStore((s) => s.connectionStatus);
  const [elapsed, setElapsed] = useState(0);
  const [healthOk, setHealthOk] = useState(false);

  const waiting = !network && status !== "live";

  useEffect(() => {
    if (!waiting) return;
    setElapsed(0);
    const t = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [waiting]);

  useEffect(() => {
    if (!waiting) return;
    let cancelled = false;
    const base = backendHttpBase();

    const ping = async () => {
      try {
        const res = await fetch(`${base}/api/health`, {
          cache: "no-store",
          mode: "cors",
        });
        if (!cancelled && res.ok) setHealthOk(true);
      } catch {
        // Expected while Render is spinning up.
      }
    };

    void ping();
    const id = setInterval(ping, 4000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [waiting]);

  if (!waiting) return null;

  const phase =
    elapsed < 5
      ? "Connecting to fleet server…"
      : elapsed < 55
        ? "Waking the free-tier server — first load can take ~30–60s"
        : "Still waking — Render free instances sleep when idle";

  return (
    <div
      className="fixed inset-0 z-[2000] flex flex-col items-center justify-center gap-6 bg-void px-6"
      role="status"
      aria-live="polite"
    >
      <div className="text-center">
        <div className="text-[11px] uppercase tracking-[0.35em] text-text-muted">
          iRA Intelligence Network
        </div>
        <h2 className="mt-3 text-lg font-semibold uppercase tracking-[0.18em] text-text-primary">
          {phase}
        </h2>
        <p className="mt-3 max-w-md text-[12px] leading-relaxed text-text-secondary">
          The demo backend sleeps after idle time on Render&apos;s free plan.
          This screen clears the moment the WebSocket comes live — no refresh
          needed.
        </p>
      </div>

      <div className="flex items-center gap-6 border border-border-subtle bg-panel px-5 py-3">
        <div className="text-center">
          <div className="tnum text-2xl text-accent-bright">{elapsed}s</div>
          <div className="mt-1 text-[10px] uppercase tracking-widest text-text-muted">
            elapsed
          </div>
        </div>
        <div className="h-10 w-px bg-border-subtle" />
        <div className="text-center">
          <div
            className="text-[12px] font-semibold uppercase tracking-widest"
            style={{
              color: healthOk ? "var(--state-healthy)" : "var(--state-degraded)",
            }}
          >
            {healthOk ? "HTTP up" : "HTTP waiting"}
          </div>
          <div className="mt-1 text-[10px] uppercase tracking-widest text-text-muted">
            health check
          </div>
        </div>
        <div className="h-10 w-px bg-border-subtle" />
        <div className="text-center">
          <div
            className="text-[12px] font-semibold uppercase tracking-widest"
            style={{ color: "var(--state-degraded)" }}
          >
            {status}
          </div>
          <div className="mt-1 text-[10px] uppercase tracking-widest text-text-muted">
            websocket
          </div>
        </div>
      </div>

      <div
        className="h-0.5 w-48 overflow-hidden bg-border-subtle"
        aria-hidden
      >
        <div className="wake-bar h-full w-1/3 bg-accent-bright" />
      </div>
    </div>
  );
}
