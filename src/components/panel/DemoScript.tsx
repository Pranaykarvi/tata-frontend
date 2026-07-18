"use client";

import { useState } from "react";

const BEATS: { title: string; control: string }[] = [
  {
    title: "Cold start — all profiles on ORR Direct, no fleet knowledge yet",
    control: "Just watch: hazards are placed but unconfirmed; every card reads ORR.",
  },
  {
    title: "Consensus fires — 3 vehicles confirm, ORR degrades, family/EV diverge",
    control: "Let it run ~150 ticks; the consensus log fills and cards reroute.",
  },
  {
    title: "Ablation — flip ROAD DNA off, all 3 collapse to ORR. This is the thesis.",
    control: "Toggle the ROAD DNA hero control; map desaturates, ablation Δ → 0/3.",
  },
  {
    title: "Judge-placed hazard — drop a pothole on Inner Ring, family abandons it",
    control: "Arm 'Pothole', click Route C on the map; C degrades and family leaves.",
  },
  {
    title: "Healing — clear hazards, DNA decays, family returns to ORR",
    control: "Press 'Clear hazards'; over ~2000 ticks segments recover to baseline.",
  },
];

export function DemoScript() {
  const [open, setOpen] = useState(false);

  return (
    <div className="border border-border-subtle bg-elevated">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-3 py-1.5 text-left"
      >
        <span className="text-[10px] uppercase tracking-widest text-text-muted">
          demo script
        </span>
        <span className="tnum text-[11px] text-text-secondary">{open ? "×" : "?"}</span>
      </button>
      {open && (
        <ol className="flex flex-col gap-2 border-t border-border-subtle px-3 py-2">
          {BEATS.map((b, i) => (
            <li key={i} className="flex flex-col">
              <span className="text-[11px] text-text-primary">
                {i + 1}. {b.title}
              </span>
              <span className="text-[10px] text-text-muted">→ {b.control}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
