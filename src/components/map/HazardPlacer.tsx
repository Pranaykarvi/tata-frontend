"use client";

import { useEffect } from "react";
import { useMap, useMapEvents } from "react-leaflet";

import { useIraStore } from "@/store/useIraStore";

// Turns a map click into an add_hazard command while placement mode is armed.
// This is the judge's "prove it isn't rigged" control, so it must feel instant.
export function HazardPlacer() {
  const map = useMap();
  const kind = useIraStore((s) => s.hazardPlacementMode);
  const send = useIraStore((s) => s.send);
  const setMode = useIraStore((s) => s.setHazardPlacementMode);

  useEffect(() => {
    const container = map.getContainer();
    container.style.cursor = kind ? "crosshair" : "";
    return () => {
      container.style.cursor = "";
    };
  }, [map, kind]);

  useMapEvents({
    click(e) {
      if (!kind) return;
      send({ cmd: "add_hazard", lat: e.latlng.lat, lng: e.latlng.lng, kind });
      setMode(null); // one placement per arm
    },
  });

  return null;
}
