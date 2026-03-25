/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Camera, Image as ImageIcon } from "lucide-react";
import { api } from "@/lib/api";
import { Skeleton } from "@/components/ui/Skeleton";

type Mode = "camera" | "upload";

export default function CapturePage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("camera");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);
  const [geoError, setGeoError] = useState("");

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cameraActive, setCameraActive] = useState(false);

  // Initialize Camera
  useEffect(() => {
    let stream: MediaStream | null = null;
    if (mode === "camera") {
      navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })
        .then(s => {
          stream = s;
          if (videoRef.current) {
            videoRef.current.srcObject = s;
            setCameraActive(true);
          }
        })
        .catch(() => {
          setError("Camera access denied or unavailable on this device.");
          setCameraActive(false);
        });
    }
    return () => {
      if (stream) stream.getTracks().forEach(track => track.stop());
      setCameraActive(false);
    };
  }, [mode]);

  // Request Live GPS
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => setGeoError("Location denied. Will require manual address entry later."),
        { enableHighAccuracy: true }
      );
    } else {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setGeoError("Geolocation not supported by this browser.");
    }
  }, []);

  const proceedWithImage = async (blob: Blob | File) => {
    setLoading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("image", blob);
      if (location) {
        formData.append("lat", location.lat.toString());
        formData.append("lng", location.lng.toString());
      }
      await api.post("/api/v1/inference/analyze", formData);
      router.push("/analysis");
    } catch (err: any) {
      setError(err.message || "Failed to analyze image");
      setLoading(false);
    }
  };

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
          if (blob) proceedWithImage(blob);
        }, "image/jpeg", 0.9);
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Only JPEG, PNG, and WebP are allowed.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("File exceeds 5MB limit.");
      return;
    }
    proceedWithImage(file);
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-olive-900 justify-center items-center p-4">
      
      {/* Background Watermark Faded */}
      <h1 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[20vw] font-serif italic text-gold-500 opacity-[0.02] pointer-events-none select-none tracking-tighter">
        CAPTURE
      </h1>

      <div className="w-full max-w-md flex flex-col h-[90vh]">
        {/* Top Progress */}
        <div className="flex flex-col items-center mb-6 z-10">
          <span className="uppercase tracking-widest text-[10px] text-gold-500 mb-2 font-bold flex items-center gap-2">
            Step 1 — Document Issue
            {loading && <span className="animate-spin text-cream-100">↻</span>}
          </span>
          <div className="w-full max-w-[200px] h-[1px] bg-gold-border relative">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: loading ? "66%" : "33%" }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
              className="absolute top-0 left-0 h-[1px] bg-gold-500"
            />
          </div>
        </div>

        {/* Action Toggle */}
        <div className="flex gap-4 mb-4 z-10 border-b border-gold-border/30 pb-4">
          <button 
            onClick={() => setMode("camera")}
            className={`flex-1 flex items-center justify-center gap-2 uppercase tracking-widest text-[10px] font-bold py-3 transition-colors ${mode === "camera" ? "text-gold-500" : "text-cream-200 hover:text-gold-400"}`}
          >
            <Camera size={14} /> Live Camera
          </button>
          <button 
            onClick={() => setMode("upload")}
            className={`flex-1 flex items-center justify-center gap-2 uppercase tracking-widest text-[10px] font-bold py-3 transition-colors ${mode === "upload" ? "text-gold-500" : "text-cream-200 hover:text-gold-400"}`}
          >
            <ImageIcon size={14} /> Upload Photo
          </button>
        </div>

        {/* Global Errors */}
        {error && <div className="z-10 mb-4 bg-error/10 border border-error p-3 text-error text-xs uppercase tracking-widest font-bold text-center">{error}</div>}

        {/* Source Feed Area */}
        <Card className="flex-1 flex flex-col justify-end items-center relative p-0 overflow-hidden border border-gold-border rounded-xl">
          {/* Faux Camera Viewfinder Corner Marks */}
          <div className="absolute top-4 left-4 w-8 h-8 border-t border-l border-gold-500 opacity-50 z-20 pointer-events-none" />
          <div className="absolute top-4 right-4 w-8 h-8 border-t border-r border-gold-500 opacity-50 z-20 pointer-events-none" />
          <div className="absolute bottom-4 left-4 w-8 h-8 border-b border-l border-gold-500 opacity-50 z-20 pointer-events-none" />
          <div className="absolute bottom-4 right-4 w-8 h-8 border-b border-r border-gold-500 opacity-50 z-20 pointer-events-none" />
          
          {loading && (
             <div className="absolute inset-0 bg-olive-900/90 z-40 flex flex-col items-center justify-center gap-4 backdrop-blur-sm">
               <span className="text-gold-500 uppercase tracking-widest text-xs font-bold animate-pulse">Running AI Inference...</span>
               <Skeleton className="w-1/2 h-1 bg-gold-500" />
             </div>
          )}

          {mode === "camera" ? (
            <>
              <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover -z-10" />
              <canvas ref={canvasRef} className="hidden" />
              {!cameraActive && !error && (
                <div className="absolute inset-0 flex items-center justify-center -z-10">
                  <span className="text-cream-200/30 uppercase tracking-widest text-xs animate-pulse">Initializing Camera...</span>
                </div>
              )}
            </>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-olive-800 -z-10 p-8 text-center group border-2 border-dashed border-gold-border/30 hover:border-gold-500/50 m-4 rounded transition-colors duration-300">
               <input type="file" title="Upload" onChange={handleFileUpload} accept="image/jpeg, image/png, image/webp" className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" />
               <div className="pointer-events-none flex flex-col items-center gap-4 text-cream-200 group-hover:text-gold-500 transition-colors">
                 <ImageIcon size={48} className="opacity-50" />
                 <span className="uppercase tracking-widest text-xs">Drag photo here or tap to browse</span>
                 <span className="text-[10px] opacity-70">JPEG, PNG, WebP (Max 5MB)</span>
               </div>
            </div>
          )}

          {/* GPS Badge */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 1 }}
            className="absolute bottom-6 left-6 px-3 py-1 bg-olive-800/80 backdrop-blur text-cream-100 border border-gold-border rounded-full flex items-center gap-2 z-20"
          >
            <div className={`w-1.5 h-1.5 rounded-full ${location ? 'bg-success animate-none' : geoError ? 'bg-error animate-none' : 'bg-gold-500 animate-[pulse_2s_ease-in-out_infinite]'}`} />
            <span className="text-[10px] uppercase tracking-widest font-mono">
              {location ? `${location.lat.toFixed(4)}° N, ${location.lng.toFixed(4)}° W` : geoError ? "GPS Denied" : "Acquiring GPS..."}
            </span>
          </motion.div>

        </Card>

        {/* Bottom Actions (Only for Camera) */}
        {mode === "camera" && (
          <div className="mt-8 flex justify-center items-center z-10 pb-8 h-20">
            <button 
              onClick={handleCapture}
              disabled={loading || !cameraActive}
              className="group relative w-20 h-20 rounded-full flex items-center justify-center transition-all duration-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="absolute inset-0 rounded-full border border-gold-500 transition-all duration-500 group-hover:bg-warning/20 group-hover:scale-110" />
              <div className="w-16 h-16 rounded-full bg-olive-900 border-2 border-gold-500 flex items-center justify-center transition-all duration-500 group-hover:scale-95 group-hover:shadow-[0_0_20px_rgba(201,184,130,0.5)]">
                <div className="w-12 h-12 rounded-full bg-gold-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-sm" />
              </div>
            </button>
          </div>
        )}
      </div>

    </div>
  );
}
