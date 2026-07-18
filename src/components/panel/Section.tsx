"use client";

import { useState } from "react";

// A collapsible sidebar zone with a thin divider and a small caret.
export function Section({
  title,
  defaultOpen = true,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="border-t border-border-subtle pt-2 first:border-t-0 first:pt-0">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between py-1"
      >
        <span className="text-[10px] uppercase tracking-[0.25em] text-text-muted">
          {title}
        </span>
        <span className="tnum text-[10px] text-text-secondary">{open ? "▾" : "▸"}</span>
      </button>
      {open && <div className="mt-1.5">{children}</div>}
    </section>
  );
}
