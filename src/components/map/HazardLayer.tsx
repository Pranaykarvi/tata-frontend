"use client";

import { Marker, Popup } from "react-leaflet";

import { hazardIcon } from "@/lib/mapIcons";
import { useIraStore } from "@/store/useIraStore";

export function HazardLayer() {
  const hazards = useIraStore((s) => s.snapshot?.hazards);
  if (!hazards) return null;

  return (
    <>
      {hazards
        .filter((h) => h.confirmed)
        .map((h) => {
          const confidencePct = Math.round(Math.min(1, h.reporter_count / 5) * 100);
          return (
            <Marker
              key={h.id}
              position={[h.lat, h.lng]}
              icon={hazardIcon(h.placed_by === "judge")}
            >
              <Popup>
                <div className="tnum">
                  <div style={{ fontWeight: 700 }}>{h.label}</div>
                  <div>type: {h.event_type}</div>
                  <div>confirmed by {h.reporter_count} vehicles</div>
                  <div>confidence {confidencePct}%</div>
                  <div>placed by: {h.placed_by}</div>
                </div>
              </Popup>
            </Marker>
          );
        })}
    </>
  );
}
