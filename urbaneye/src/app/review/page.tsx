"use client";

import React from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/Badge";

export default function ReviewPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen py-24 px-6 flex justify-center relative overflow-hidden bg-olive-900">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-gold-500/5 via-olive-900 to-olive-900 pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-3xl relative z-10"
      >
        <div className="text-center mb-16">
          <span className="text-gold-500 uppercase tracking-widest text-[#10px] font-bold block mb-4">Final Review</span>
          <h1 className="font-serif text-6xl">Formal Submission</h1>
        </div>

        {/* The Document Preview */}
        <div className="bg-[#EFEFE8] text-[#111111] p-10 md:p-16 rounded shadow-[0_20px_50px_rgba(0,0,0,0.5)] relative">
          
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-olive-900 via-gold-500 to-olive-900" />
          
          {/* Header */}
          <div className="flex justify-between items-start border-b border-[#D4C99A] pb-8 mb-12">
            <div>
              <h2 className="font-serif text-3xl font-bold italic mb-2">Notice of Defect</h2>
              <p className="uppercase tracking-widest text-[10px] text-black/60 font-bold">Document ID: PRE-SUBMIT-AUTH</p>
            </div>
            <div className="text-right">
              <Badge color="gold" className="text-black bg-[#D4C99A] border-none">Dept. of Transportation</Badge>
              <div className="mt-4 text-xs font-mono font-bold">2026-03-24</div>
            </div>
          </div>

          <div className="space-y-12">
            {/* Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-[10px] uppercase tracking-widest text-black/50 font-bold border-l-2 border-[#D4C99A] pl-3">Location</div>
              <div className="md:col-span-2 font-serif text-xl">120 Broadway, Near Intersection<br/><span className="text-sm font-sans block mt-1 text-black/70">New York, NY 10271</span></div>
            </div>

            {/* Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-[10px] uppercase tracking-widest text-black/50 font-bold border-l-2 border-[#D4C99A] pl-3">Issue Category</div>
              <div className="md:col-span-2 font-serif text-xl">Pothole / Road Surface Damage</div>
            </div>

            {/* Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-[10px] uppercase tracking-widest text-black/50 font-bold border-l-2 border-[#D4C99A] pl-3">AI Analysis Summary</div>
              <div className="md:col-span-2 font-sans text-sm leading-loose">
                Severe surface degradation. Estimated depth exceeds 4 inches, presenting a moderate hazard to vehicular traffic.
              </div>
            </div>
          </div>

          {/* SLA Timeline */}
          <div className="mt-16 pt-12 border-t border-black/10">
            <p className="text-[10px] uppercase tracking-widest text-black/50 font-bold mb-6 text-center">Service Level Agreement Timeline</p>
            <div className="relative flex justify-between items-center px-4">
              <div className="absolute top-1/2 left-0 w-full h-[1px] bg-[#D4C99A] -z-10" />
              
              <div className="flex flex-col items-center bg-[#EFEFE8] px-2">
                <div className="w-3 h-3 rounded-full bg-olive-900 border-2 border-[#D4C99A] mb-2" />
                <span className="text-[9px] uppercase tracking-widest font-bold text-olive-900">Submission</span>
              </div>
              <div className="flex flex-col items-center bg-[#EFEFE8] px-2">
                <div className="w-3 h-3 rounded-full bg-transparent border-2 border-[#D4C99A] mb-2" />
                <span className="text-[9px] uppercase tracking-widest font-bold text-black/40">Inspection (48h)</span>
              </div>
              <div className="flex flex-col items-center bg-[#EFEFE8] px-2">
                <div className="w-3 h-3 rounded-full bg-transparent border-2 border-[#D4C99A] mb-2" />
                <span className="text-[9px] uppercase tracking-widest font-bold text-black/40">Resolution (14d)</span>
              </div>
            </div>
          </div>

        </div>

        <button 
          onClick={() => router.push("/confirmation")}
          className="mt-12 w-full bg-olive-900 border border-gold-500 text-gold-500 uppercase tracking-widest text-sm font-bold py-6 rounded transition-all duration-500 hover:bg-gold-500 hover:text-olive-900 hover:shadow-[0_0_30px_rgba(201,184,130,0.4)]"
        >
          Lodge Complaint
        </button>

      </motion.div>
    </div>
  );
}
