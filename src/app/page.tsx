"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";

import { TopBar } from "@/components/panel/TopBar";
import { BackendWakeOverlay } from "@/components/BackendWakeOverlay";
import { useIraStore } from "@/store/useIraStore";

// The map touches Leaflet (window/document) so it must never render on the server.
const NetworkMap = dynamic(
  () => import("@/components/map/NetworkMap").then((m) => m.NetworkMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center text-text-muted">
        initialising corridor…
      </div>
    ),
  }
);

const Sidebar = dynamic(
  () => import("@/components/panel/Sidebar").then((m) => m.Sidebar),
  { ssr: false }
);

export default function Page() {
  const init = useIraStore((s) => s.init);
  const teardown = useIraStore((s) => s.teardown);
  const dnaOff = useIraStore((s) => s.snapshot?.use_road_dna === false);

  useEffect(() => {
    init();
    return () => teardown();
  }, [init, teardown]);

  return (
    <main className="grid h-screen grid-cols-[1fr_420px] grid-rows-[auto_1fr] bg-void">
      <BackendWakeOverlay />
      <div className="col-span-2">
        <TopBar />
      </div>

      <section
        className={`relative row-start-2 border-r border-border-subtle ${
          dnaOff ? "dna-off" : "dna-on"
        }`}
      >
        <NetworkMap />
        {dnaOff && (
          <div className="pointer-events-none absolute inset-x-0 top-0 z-[1200] border-b-2 border-hazard bg-hazard/20 py-1.5 text-center">
            <span className="text-[12px] font-semibold uppercase tracking-wider text-text-primary">
              Road DNA disabled — all profiles collapse to fastest route
            </span>
          </div>
        )}
      </section>

      <aside className="row-start-2 overflow-y-auto bg-panel">
        <Sidebar />
      </aside>
    </main>
  );
}
