// Runtime access to the CSS design tokens. Colours live only in globals.css;
// the map needs concrete colour strings for Leaflet, so we read them from the
// computed styles at runtime rather than hardcoding hex anywhere in .tsx.

const cache = new Map<string, string>();

export function cssVar(name: string): string {
  if (typeof window === "undefined") return "transparent";
  const cached = cache.get(name);
  if (cached) return cached;
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  if (value) cache.set(name, value);
  return value || "transparent";
}

import type { RouteId } from "@/lib/types";

export function routeColor(route: RouteId): string {
  return cssVar(`--route-${route.toLowerCase()}`);
}
