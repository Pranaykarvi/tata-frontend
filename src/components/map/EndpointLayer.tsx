"use client";

import { Marker, Tooltip } from "react-leaflet";

import { endpointIcon } from "@/lib/mapIcons";
import { useIraStore } from "@/store/useIraStore";

export function EndpointLayer() {
  const network = useIraStore((s) => s.network);
  if (!network) return null;

  return (
    <>
      <Marker
        position={[network.origin.lat, network.origin.lng]}
        icon={endpointIcon("origin")}
      >
        <Tooltip direction="top" offset={[0, -10]}>
          Marathahalli (origin)
        </Tooltip>
      </Marker>
      <Marker
        position={[network.destination.lat, network.destination.lng]}
        icon={endpointIcon("destination")}
      >
        <Tooltip direction="top" offset={[0, -10]}>
          Silk Board (destination)
        </Tooltip>
      </Marker>
    </>
  );
}
