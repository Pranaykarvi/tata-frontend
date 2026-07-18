import L from "leaflet";

import { cssVar } from "@/lib/tokens";

// Marker glyphs are built as div icons so we never ship Leaflet's default PNG
// marker assets and every colour still flows from the CSS tokens.

export function hazardIcon(judgePlaced: boolean): L.DivIcon {
  const fill = cssVar("--state-hazard");
  const ring = judgePlaced
    ? `box-shadow:0 0 0 3px ${cssVar("--state-confirmed")};`
    : "";
  return L.divIcon({
    className: "",
    iconSize: [16, 16],
    iconAnchor: [8, 8],
    html: `<div style="width:14px;height:14px;transform:rotate(45deg);background:${fill};border:1px solid var(--bg-void);${ring}"></div>`,
  });
}

export function chargerIcon(reliable: boolean): L.DivIcon {
  const color = reliable ? cssVar("--state-healthy") : cssVar("--state-degraded");
  return L.divIcon({
    className: "",
    iconSize: [14, 14],
    iconAnchor: [7, 7],
    html: `<div style="width:12px;height:12px;background:${color};border:1px solid var(--bg-void);display:flex;align-items:center;justify-content:center;font-size:9px;color:var(--bg-void);font-weight:700;">⚡</div>`,
  });
}

export function endpointIcon(kind: "origin" | "destination"): L.DivIcon {
  const color =
    kind === "origin" ? cssVar("--state-healthy") : cssVar("--state-hazard");
  const label = kind === "origin" ? "O" : "D";
  return L.divIcon({
    className: "",
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    html: `<div style="width:20px;height:20px;border-radius:50%;background:var(--bg-void);border:2px solid ${color};display:flex;align-items:center;justify-content:center;font-size:11px;color:${color};font-weight:700;font-family:var(--font-mono);">${label}</div>`,
  });
}
