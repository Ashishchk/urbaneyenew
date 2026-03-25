/* eslint-disable react-hooks/purity */
"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";

export default function ConfirmationPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden bg-olive-900 border-x-[12px] border-gold-500">
      
      {/* Floating Particles */}
      {mounted && [...Array(15)].map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 100, x: Math.random() * window.innerWidth - window.innerWidth/2 }}
          animate={{ opacity: [0, 0.8, 0], y: -200, rotate: Math.random() * 360 }}
          transition={{ duration: 5 + Math.random() * 5, repeat: Infinity, delay: Math.random() * 5 }}
          className="absolute text-gold-400 text-sm md:text-xl pointer-events-none drop-shadow-[0_0_8px_rgba(201,184,130,0.8)]"
          style={{ left: "50%", bottom: "-10%" }}
        >
          ✦
        </motion.div>
      ))}

      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
        className="text-center z-10 p-6"
      >
        <div className="mb-12 border-b border-t border-gold-border py-8 px-4 inline-block">
          <span className="uppercase tracking-widest text-[#6B8F4E] text-xs font-bold block mb-4 animate-pulse">Official Record Initialized</span>
          <h1 className="font-serif text-5xl md:text-7xl">Complaint Submitted</h1>
        </div>

        <div className="mb-16">
          <span className="text-cream-200 uppercase tracking-widest text-[10px] font-bold block mb-2">Tracking Identification</span>
          <div className="font-mono text-3xl md:text-5xl text-gold-500 tracking-[0.2em] relative inline-block group">
            <span className="absolute inset-0 bg-gold-500 blur-xl opacity-20 group-hover:opacity-40 transition-opacity" />
            GRM-2026-A7X3K9
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          <Button variant="secondary" className="w-full sm:w-auto" onClick={() => window.print()}>
            Download PDF
          </Button>
          <Button className="w-full sm:w-auto" onClick={() => router.push("/track/GRM-2026-A7X3K9")}>
            Track Complaint
          </Button>
        </div>
      </motion.div>

    </div>
  );
}
