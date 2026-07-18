"use client";

import { Marker, Popup } from "react-leaflet";

import { chargerIcon } from "@/lib/mapIcons";
import { useIraStore } from "@/store/useIraStore";

export function ChargerLayer() {
  const chargers = useIraStore((s) => s.network?.chargers);
  if (!chargers) return null;

  return (
    <>
      {chargers.map((c) => (
        <Marker
          key={c.id}
          position={[c.lat, c.lng]}
          icon={chargerIcon(c.reliability >= 0.8)}
        >
          <Popup>
            <div className="tnum">
              <div style={{ fontWeight: 700 }}>{c.name} charger</div>
              <div>reliability {Math.round(c.reliability * 100)}%</div>
              <div>{c.stalls} stalls · route {c.route_id}</div>
            </div>
          </Popup>
        </Marker>
      ))}
    </>
  );
}
