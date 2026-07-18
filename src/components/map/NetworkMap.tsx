"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer } from "react-leaflet";

import { ChargerLayer } from "@/components/map/ChargerLayer";
import { ConfirmationBanner } from "@/components/map/ConfirmationBanner";
import { EndpointLayer } from "@/components/map/EndpointLayer";
import { FitBounds } from "@/components/map/FitBounds";
import { HazardLayer } from "@/components/map/HazardLayer";
import { HazardPlacer } from "@/components/map/HazardPlacer";
import { MapControls } from "@/components/map/MapControls";
import { MapLegend } from "@/components/map/MapLegend";
import { SegmentLayer } from "@/components/map/SegmentLayer";
import { VehicleLayer } from "@/components/map/VehicleLayer";

const CARTO_DARK = "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";
const CARTO_ATTR =
  '&copy; <a href="https://carto.com/">CARTO</a> · &copy; OpenStreetMap contributors';

export function NetworkMap() {
  // Render the map only after mount so Leaflet initializes against a single,
  // fresh DOM node — belt-and-braces with reactStrictMode:false.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return (
    <div className="relative h-full w-full">
      <MapContainer
        key="ira-map"
        center={[12.937, 77.66]}
        zoom={13}
        zoomControl
        className="h-full w-full"
        preferCanvas={false}
      >
        <TileLayer url={CARTO_DARK} attribution={CARTO_ATTR} />
        <FitBounds />
        <SegmentLayer />
        <ChargerLayer />
        <HazardLayer />
        <EndpointLayer />
        <VehicleLayer />
        <HazardPlacer />
      </MapContainer>
      <ConfirmationBanner />
      <MapControls />
      <MapLegend />
    </div>
  );
}
