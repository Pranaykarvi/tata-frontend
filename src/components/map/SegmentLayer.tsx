"use client";

import { useMemo } from "react";
import { Polyline } from "react-leaflet";
import type { LatLngExpression } from "leaflet";

import { segmentHealth, segmentPathOptions } from "@/lib/mapStyle";
import type { ProfileId, RouteId } from "@/lib/types";
import { useIraStore } from "@/store/useIraStore";

export function SegmentLayer() {
  const network = useIraStore((s) => s.network);
  const snapshot = useIraStore((s) => s.snapshot);
  const selectedProfileId = useIraStore((s) => s.selectedProfileId);

  const highlightRoute: RouteId | null = useMemo(() => {
    if (!selectedProfileId || !snapshot) return null;
    const rec = snapshot.recommendations.find(
      (r) => r.profile_id === (selectedProfileId as ProfileId)
    );
    return rec?.route_id ?? null;
  }, [selectedProfileId, snapshot]);

  const confirmedSegments = useMemo(() => {
    const set = new Set<string>();
    snapshot?.hazards.forEach((h) => {
      if (h.confirmed) set.add(h.segment_id);
    });
    return set;
  }, [snapshot]);

  if (!network) return null;

  return (
    <>
      {network.segments.map((seg) => {
        const dna = snapshot?.road_dna[seg.id];
        const health = segmentHealth(dna, confirmedSegments.has(seg.id));
        const dimmed = highlightRoute !== null && seg.route_id !== highlightRoute;
        const positions: LatLngExpression[] = seg.points.map((p) => [p.lat, p.lng]);
        return (
          <Polyline
            key={seg.id}
            positions={positions}
            pathOptions={segmentPathOptions(seg.route_id, health, dimmed)}
            className="seg-path"
          />
        );
      })}
    </>
  );
}
