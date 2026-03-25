/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";

const MapProvider = dynamic(() => import("../../components/MapProvider"), { ssr: false });

export default function MapPage() {
  const [displayMode, setDisplayMode] = useState<"markers" | "heatmap">("markers");
  const [complaints, setComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("all");

  useEffect(() => {
    const fetchComplaints = async () => {
      setLoading(true);
      try {
        let url = `/api/v1/map/complaints?from=2025-01-01`;
        if (category !== "all") {
          const typeMap:Record<string,string> = {
            "pothole": "Pothole",
            "lighting": "Lighting",
            "water": "Water",
            "garbage": "Garbage"
          };
          url += `&type=${typeMap[category] || category}`;
        }
        
        const res = await api.get(url);
        setComplaints(res.complaints || []);
      } catch (err) {
        console.error("Failed to fetch map data", err);
        setComplaints([]);
      } finally {
        setLoading(false);
      }
    };
    fetchComplaints();
  }, [category]);
  
  const heatmapData = complaints.map(c => [c.lat, c.lng, 1.0] as [number, number, number]);

  return (
    <div className="h-screen w-full relative bg-olive-900 border-[10px] border-olive-900">
      
      {/* Map Layer */}
      {complaints.length === 0 && !loading ? (
        <div className="absolute inset-0 z-[500] flex items-center justify-center pointer-events-none">
          <Card className="bg-olive-800/90 border border-gold-border text-center p-8">
            <h2 className="font-serif text-3xl text-gold-500 italic mb-2">No Reports Found</h2>
            <p className="text-cream-200 text-sm font-sans uppercase tracking-widest">No complaints in this area yet</p>
          </Card>
        </div>
      ) : null}

      <MapProvider 
        center={[28.6139, 77.2090]} 
        zoom={11} 
        displayMode={displayMode}
        geotags={heatmapData}
        complaints={complaints}
        className="w-full h-full grayscale-[0.8] invert-[0.9] hue-rotate-180 brightness-[0.7] contrast-150"
      />

      {/* Floating Filter Panel */}
      <div className="absolute top-8 left-8 z-[1000] w-full max-w-sm">
        <Card className="bg-olive-800/90 backdrop-blur-md border border-gold-500/50 p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-serif text-2xl italic text-gold-500">City Insights</h2>
            <div className="flex items-center gap-2">
              {loading && <span className="animate-spin text-gold-500">↻</span>}
              <span className={`w-2 h-2 rounded-full ${loading ? 'bg-warning' : 'bg-success animate-pulse'}`} />
              <span className="uppercase tracking-widest text-[8px] text-cream-200">Live</span>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label className="uppercase tracking-widest text-[10px] text-cream-200 font-bold block mb-2">Issue Category</label>
              <select 
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full bg-transparent border-b border-gold-border text-cream-100 pb-2 focus:outline-none focus:border-gold-500 appearance-none font-sans text-sm"
              >
                <option value="all">All Infrastructure</option>
                <option value="pothole">Surface Damage (Pothole)</option>
                <option value="lighting">Street Lighting</option>
                <option value="water">Water/Drainage</option>
                <option value="garbage">Waste/Garbage</option>
              </select>
            </div>

            <div>
              <label className="uppercase tracking-widest text-[10px] text-cream-200 font-bold block mb-2">Display Mode</label>
              <div className="flex border border-gold-border rounded p-1">
                <button 
                  onClick={() => setDisplayMode("markers")}
                  className={`flex-1 uppercase tracking-widest text-[10px] py-2 transition-colors rounded-sm ${displayMode === "markers" ? "bg-gold-500 text-olive-900 font-bold" : "text-cream-200 hover:text-gold-500"}`}
                >Markers</button>
                <button 
                  onClick={() => setDisplayMode("heatmap")}
                  className={`flex-1 uppercase tracking-widest text-[10px] py-2 transition-colors rounded-sm ${displayMode === "heatmap" ? "bg-gold-500 text-olive-900 font-bold" : "text-cream-200 hover:text-gold-500"}`}
                >Heatmap</button>
              </div>
            </div>

            <Button variant="secondary" className="w-full mt-4">Generate Report</Button>
          </div>
        </Card>
      </div>

      {/* Stats overlay bottom right */}
      <div className="absolute bottom-8 right-8 z-[1000] flex gap-4">
        <Card className="bg-olive-900 border border-gold-border px-6 py-4">
          <span className="uppercase tracking-widest text-[10px] text-cream-200 block">Active Nodes</span>
          <span className="font-serif text-3xl text-gold-500">{loading ? "..." : complaints.length.toLocaleString()}</span>
        </Card>
      </div>

    </div>
  );
}
