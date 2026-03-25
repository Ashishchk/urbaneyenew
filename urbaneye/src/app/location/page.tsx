"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Divider } from "@/components/ui/Divider";
import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/Skeleton";

// Dynamically import Leaflet map to avoid SSR issues
const MapProvider = dynamic(() => import("../../components/MapProvider"), { ssr: false });

export default function LocationPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Address State
  const [coords, setCoords] = useState<[number, number] | null>(null);
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [zip, setZip] = useState("");
  const [details, setDetails] = useState("");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setCoords([lat, lng]);

        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`);
          if (res.ok) {
            const data = await res.json();
            setStreet(data.address?.road || data.address?.neighbourhood || data.display_name.split(',')[0]);
            setCity(data.address?.city || data.address?.town || data.address?.county || "");
            setZip(data.address?.postcode || "");
          }
        } catch (e) {
          console.error("Reverse geocoding failed");
        } finally {
          setLoading(false);
        }
      }, () => {
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, []);

  return (
    <div className="min-h-screen flex relative overflow-hidden bg-olive-900">
      
      {/* Left Column - Map */}
      <div className="w-1/2 relative hidden lg:block border-r border-gold-border">
        {mounted && coords ? (
          <MapProvider 
            center={coords} 
            zoom={15} 
            className="w-full h-full grayscale-[0.8] invert-[0.9] hue-rotate-180 brightness-[0.8] contrast-125"
          />
        ) : mounted && !loading ? (
          <div className="w-full h-full bg-olive-800 flex items-center justify-center p-8 text-center">
            <p className="font-serif text-cream-200 text-lg">Location unavailable.<br/><span className="text-xs uppercase tracking-widest text-cream-200/50 font-sans mt-2 block">Please use manual entry</span></p>
          </div>
        ) : (
          <div className="w-full h-full bg-olive-800 flex items-center justify-center">
            <span className="text-gold-500 uppercase tracking-widest text-xs animate-pulse">Initializing Map...</span>
          </div>
        )}
        {/* Vignette over map */}
        <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_100px_rgba(15,17,8,1)]" />
      </div>

      {/* Right Column - Address Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="w-full max-w-xl"
        >
          <div className="mb-12">
            <span className="text-gold-500 uppercase tracking-widest text-xs font-bold italic mb-4 block flex gap-2 items-center">
              Step 2 {loading && <span className="animate-spin">↻</span>}
            </span>
            <h2 className="font-serif text-5xl">Verify Location</h2>
          </div>

          <form className="space-y-8" onSubmit={(e) => { e.preventDefault(); router.push("/duplicate-check"); }}>
            <div className="space-y-2">
              <label className="uppercase tracking-widest text-[10px] text-cream-200 font-bold block">Street Address</label>
              {loading ? <Skeleton className="h-10 w-full" /> : <Input value={street} onChange={e => setStreet(e.target.value)} required />}
            </div>

            <Divider hideStar />

            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="uppercase tracking-widest text-[10px] text-cream-200 font-bold block">City</label>
                {loading ? <Skeleton className="h-10 w-full" /> : <Input value={city} onChange={e => setCity(e.target.value)} required />}
              </div>
              <div className="space-y-2">
                <label className="uppercase tracking-widest text-[10px] text-cream-200 font-bold block">Zip Code</label>
                {loading ? <Skeleton className="h-10 w-full" /> : <Input value={zip} onChange={e => setZip(e.target.value)} required />}
              </div>
            </div>

            <Divider hideStar />

            <div className="space-y-2 relative">
              <label className="uppercase tracking-widest text-[10px] text-cream-200 font-bold block">Additional Details (Optional)</label>
              <textarea 
                value={details}
                onChange={e => setDetails(e.target.value)}
                className="w-full bg-transparent border-b border-gold-border text-cream-100 pb-2 focus:outline-none focus:border-gold-500 transition-colors duration-500 font-sans resize-none h-10 overflow-hidden" 
                placeholder="E.g. Southbound lane..."
              />
            </div>

            <div className="pt-12 flex items-center gap-6">
              <Button type="button" variant="ghost" onClick={() => router.back()}>Back</Button>
              <Button type="submit" className="flex-1" disabled={loading}>Verify Address</Button>
            </div>
          </form>
        </motion.div>
      </div>

    </div>
  );
}
