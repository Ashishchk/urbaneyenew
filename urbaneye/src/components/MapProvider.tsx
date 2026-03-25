/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMap, Tooltip } from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import "leaflet.heat";

// Fix Leaflet marker icons issue in Next.js
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

const getIcon = (type: string) => {
  let color = "#3A6B8F"; // default Steel
  if (type === "Pothole") color = "#A63D2F"; // Rust
  else if (type === "Garbage") color = "#6B8F4E"; // Olive
  else if (type === "Lighting") color = "#C4883A"; // Amber
  else if (type === "Water") color = "#3A6B8F"; // Steel
  else if (type === "Other") color = "#C9B882"; // Gold

  return L.divIcon({
    className: 'custom-div-icon',
    html: `<div style="background-color:${color};width:16px;height:16px;border-radius:50%;border:1px solid #C9B882;box-shadow:0 0 10px ${color}"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8]
  });
};

function HeatmapLayer({ points }: { points: [number, number, number][] }) {
  const map = useMap();

  useEffect(() => {
    if (!points || points.length === 0) return;
    
    // @ts-ignore
    const heat = L.heatLayer(points, {
      radius: 25,
      blur: 15,
      maxZoom: 17,
      gradient: { 0.4: 'blue', 0.6: 'cyan', 0.7: 'lime', 0.8: 'yellow', 1.0: 'red' }
    }).addTo(map);

    return () => {
      map.removeLayer(heat);
    };
  }, [map, points]);

  return null;
}

interface MapProps {
  center: [number, number];
  zoom: number;
  className?: string;
  displayMode?: "markers" | "heatmap";
  geotags?: [number, number, number][];
  complaints?: any[];
}

export default function MapProvider({ center, zoom, className = "h-full w-full", displayMode = "markers", geotags = [], complaints = [] }: MapProps) {
  return (
    <div className={className}>
      <MapContainer 
        center={center} 
        zoom={zoom} 
        scrollWheelZoom={true} 
        style={{ height: "100%", width: "100%", background: "#0F1108" }}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        {displayMode === "markers" && complaints.length > 0 ? (
          <MarkerClusterGroup chunkedLoading>
            {complaints.map((c, i) => (
              <Marker key={i} position={[c.lat, c.lng]} icon={getIcon(c.type)}>
                <Tooltip direction="top" className="bg-olive-900 border border-gold-border text-cream-100 font-sans text-xs">
                  <strong>{c.type}</strong><br/>
                  <span className="opacity-70">{c.status}</span>
                </Tooltip>
              </Marker>
            ))}
          </MarkerClusterGroup>
        ) : displayMode === "markers" && (
          <Marker position={center} />
        )}
        {displayMode === "heatmap" && geotags.length > 0 && <HeatmapLayer points={geotags} />}
      </MapContainer>
    </div>
  );
}
