"use client";

import L from "leaflet";
import { useEffect, useMemo, useRef, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Marker, Popup, Tooltip } from "react-leaflet";

import { CarAnon } from "@/components/map/cars/CarAnon";
import { CarEv } from "@/components/map/cars/CarEv";
import { CarSedan } from "@/components/map/cars/CarSedan";
import { CarSuv } from "@/components/map/cars/CarSuv";
import { VehiclePopup } from "@/components/map/VehiclePopup";
import { routeColor } from "@/lib/tokens";
import type { EgoVehicleView, VehicleView } from "@/lib/types";
import { useIraStore } from "@/store/useIraStore";

interface Anim {
  sLat: number;
  sLng: number;
  tLat: number;
  tLng: number;
  start: number;
}
const SNAP_DEG2 = 0.01 * 0.01;

function batteryColor(pct: number): string {
  if (pct > 40) return "var(--state-healthy)";
  if (pct >= 20) return "var(--state-degraded)";
  return "var(--state-hazard)";
}

function BatteryRing({ pct }: { pct: number }) {
  const r = 18;
  const c = 2 * Math.PI * r;
  const filled = (Math.max(0, Math.min(100, pct)) / 100) * c;
  return (
    <svg
      width={42}
      height={42}
      viewBox="0 0 42 42"
      style={{ position: "absolute", inset: 0 }}
    >
      <circle cx={21} cy={21} r={r} fill="none" stroke="var(--border-subtle)" strokeWidth={2.5} />
      <circle
        cx={21}
        cy={21}
        r={r}
        fill="none"
        stroke={batteryColor(pct)}
        strokeWidth={2.5}
        strokeDasharray={`${filled} ${c}`}
        strokeLinecap="round"
        transform="rotate(-90 21 21)"
      />
    </svg>
  );
}

function OccupancyBadge() {
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        right: 0,
        display: "grid",
        gridTemplateColumns: "3px 3px",
        gap: 1.5,
        padding: 2,
        background: "var(--bg-void)",
        border: "1px solid var(--border-strong)",
      }}
    >
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          style={{ width: 3, height: 3, borderRadius: "50%", background: "var(--accent-bright)" }}
        />
      ))}
    </div>
  );
}

function MotionLines() {
  return (
    <div style={{ position: "absolute", bottom: -2, display: "flex", gap: 2, opacity: 0.5 }}>
      {[0, 1, 2].map((i) => (
        <span key={i} style={{ width: 1.5, height: 5, background: "currentColor" }} />
      ))}
    </div>
  );
}

function egoCar(v: EgoVehicleView) {
  if (v.profile_id === "family") return <CarSuv size={30} />;
  if (v.profile_id === "ev_owner") return <CarEv size={28} />;
  return <CarSedan size={28} />;
}

function buildIcon(v: VehicleView): L.DivIcon {
  if (v.kind === "fleet") {
    const html = renderToStaticMarkup(
      <div
        style={{
          width: 22,
          height: 22,
          color: "var(--fleet-anon)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `rotate(${v.heading}deg)`,
        }}
      >
        <CarAnon size={18} />
      </div>
    );
    return L.divIcon({ className: "", iconSize: [22, 22], iconAnchor: [11, 11], html });
  }

  const isEv = v.profile_id === "ev_owner";
  const isFamily = v.profile_id === "family";
  const isCommuter = v.profile_id === "commuter";
  const html = renderToStaticMarkup(
    <div style={{ position: "relative", width: 42, height: 42, color: routeColor(v.route_id) }}>
      {isEv && <BatteryRing pct={v.status.battery_pct ?? 0} />}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `rotate(${v.heading}deg)`,
        }}
      >
        {isCommuter && <MotionLines />}
        {egoCar(v)}
      </div>
      {isFamily && <OccupancyBadge />}
    </div>
  );
  return L.divIcon({ className: "", iconSize: [42, 42], iconAnchor: [21, 21], html });
}

function VehicleMarker({ v, pos }: { v: VehicleView; pos: [number, number] }) {
  const batteryKey = v.kind === "ego" ? Math.round(v.status.battery_pct ?? -1) : -1;
  const icon = useMemo(
    () => buildIcon(v),
    // Rebuild only when a visible attribute changes — not every animation frame.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [v.kind, v.route_id, Math.round(v.heading), batteryKey, v.kind === "ego" ? v.profile_id : ""]
  );
  return (
    <Marker
      position={pos}
      icon={icon}
      zIndexOffset={v.kind === "ego" ? 1000 : 0}
    >
      <Tooltip direction="top" offset={[0, -14]} opacity={1}>
        {v.kind === "ego" ? `${v.model} · your car` : "anonymous fleet vehicle"}
      </Tooltip>
      <Popup>
        <VehiclePopup vehicle={v} />
      </Popup>
    </Marker>
  );
}

export function VehicleLayer() {
  const vehicles = useIraStore((s) => s.snapshot?.vehicles);
  const interval = useIraStore((s) => s.snapshot?.speed_interval ?? 0.6);

  const anim = useRef<Record<string, Anim>>({});
  const rendered = useRef<Record<string, [number, number]>>({});
  const [positions, setPositions] = useState<Record<string, [number, number]>>({});

  useEffect(() => {
    if (!vehicles) return;
    const now = performance.now();
    vehicles.forEach((v) => {
      const cur = rendered.current[v.id] ?? [v.lat, v.lng];
      const d2 = (cur[0] - v.lat) ** 2 + (cur[1] - v.lng) ** 2;
      const start: [number, number] = d2 > SNAP_DEG2 ? [v.lat, v.lng] : cur;
      anim.current[v.id] = {
        sLat: start[0],
        sLng: start[1],
        tLat: v.lat,
        tLng: v.lng,
        start: now,
      };
    });
  }, [vehicles]);

  useEffect(() => {
    let raf = 0;
    const dur = Math.max(120, interval * 1000);
    const frame = () => {
      const now = performance.now();
      const next: Record<string, [number, number]> = {};
      for (const [id, a] of Object.entries(anim.current)) {
        const t = Math.min(1, (now - a.start) / dur);
        next[id] = [a.sLat + (a.tLat - a.sLat) * t, a.sLng + (a.tLng - a.sLng) * t];
      }
      rendered.current = next;
      setPositions(next);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [interval]);

  if (!vehicles) return null;

  return (
    <>
      {vehicles.map((v) => (
        <VehicleMarker key={v.id} v={v} pos={positions[v.id] ?? [v.lat, v.lng]} />
      ))}
    </>
  );
}
