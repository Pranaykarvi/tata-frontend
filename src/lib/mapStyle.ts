import type { PathOptions } from "leaflet";

import type { RouteId, SegmentDNA } from "@/lib/types";
import { cssVar, routeColor } from "@/lib/tokens";

export type SegmentHealth = "healthy" | "degraded" | "hazard";

export function segmentHealth(
  dna: SegmentDNA | undefined,
  hasConfirmedHazard: boolean
): SegmentHealth {
  if (hasConfirmedHazard) return "hazard";
  if (!dna) return "healthy";
  if (dna.comfort >= 75 && dna.flood_risk < 25) return "healthy";
  return "degraded";
}

export function segmentPathOptions(
  route: RouteId,
  health: SegmentHealth,
  dimmed: boolean
): PathOptions {
  let color: string;
  let weight: number;
  let opacity: number;
  let dashArray: string | undefined;

  if (health === "hazard") {
    color = cssVar("--state-hazard");
    weight = 6;
    opacity = 1;
    dashArray = "6 6";
  } else if (health === "degraded") {
    color = cssVar("--state-degraded");
    weight = 5;
    opacity = 0.85;
  } else {
    color = routeColor(route);
    weight = 4;
    opacity = 0.55;
  }

  if (dimmed) opacity = 0.2;

  return { color, weight, opacity, dashArray, lineCap: "round", lineJoin: "round" };
}
