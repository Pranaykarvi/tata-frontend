"use client";

import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";

import { useIraStore } from "@/store/useIraStore";

// Fit the whole corridor once, on first network load. Never re-fit afterwards —
// the judge pans/zooms freely without the view snapping back.
export function FitBounds() {
  const map = useMap();
  const network = useIraStore((s) => s.network);
  const fitted = useRef(false);

  useEffect(() => {
    if (fitted.current || !network) return;
    const pts: L.LatLngExpression[] = [];
    network.segments.forEach((seg) =>
      seg.points.forEach((p) => pts.push([p.lat, p.lng]))
    );
    if (pts.length === 0) return;
    map.fitBounds(L.latLngBounds(pts), { padding: [40, 40] });
    fitted.current = true;
  }, [map, network]);

  return null;
}
