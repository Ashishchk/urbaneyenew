"use client";

import React from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Divider } from "@/components/ui/Divider";

export default function AnalysisPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-5">
        <span className="text-watermark -rotate-12">ANALYSIS</span>
      </div>

      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-12 z-10">
        
        {/* Left Column - Image */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="relative aspect-square w-full rounded-sm overflow-hidden border border-gold-border"
        >
          {/* Simulated Image - actually a dark colored block with grain */}
          <div className="absolute inset-0 bg-olive-800" />
          <div className="absolute inset-0 bg-gradient-to-t from-olive-900 to-transparent opacity-80" />
          
          {/* Bounding Box overlay */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.8, duration: 1 }}
            className="absolute top-1/4 left-1/4 w-1/2 h-1/2 border border-error bg-error/10"
          >
            <span className="absolute -top-6 left-0 text-[10px] text-error uppercase tracking-widest font-bold">Pothole High Severity</span>
          </motion.div>
        </motion.div>

        {/* Right Column - Results */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1.5, ease: "easeOut", delay: 0.3 }}
          className="flex flex-col justify-center"
        >
          <div className="flex gap-4 items-center mb-6">
            <Badge color="gold">Detected Issue</Badge>
            <Badge color="error" className="bg-[#A63D2F] text-white">Pothole</Badge>
          </div>

          <h2 className="font-serif text-5xl mb-4">Infrastructure Damage</h2>
          
          {/* Confidence Score */}
          <div className="my-8">
            <div className="flex justify-between items-end mb-2">
              <span className="uppercase tracking-widest text-[#A09880] text-xs font-bold">AI Confidence</span>
              <span className="font-serif italic text-gold-500 text-2xl">94%</span>
            </div>
            <div className="w-full h-[1px] bg-gold-border relative">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: "94%" }}
                transition={{ duration: 2, ease: "circOut" }}
                className="absolute top-0 left-0 h-[1px] bg-gold-500"
              />
            </div>
          </div>

          {/* AI Summary Card */}
          <Card className="border-l-2 border-l-gold-500 bg-olive-800/50 mb-8 p-6">
            <p className="font-sans text-cream-100 text-sm leading-relaxed">
              CivicAI Vision indicates severe surface degradation. Estimated depth exceeds 4 inches, presenting a moderate hazard to vehicular traffic. Recommended routing to Department of Transportation.
            </p>
          </Card>

          <Divider hideStar />

          {/* Actions */}
          <div className="flex items-center gap-8 mt-4">
            <button 
              onClick={() => router.back()}
              className="uppercase tracking-widest text-xs font-bold text-cream-200 transition-colors duration-500 hover:text-gold-500 relative group"
            >
              Retake Image
              <div className="absolute -bottom-2 left-0 w-0 h-[1px] bg-gold-500 transition-all duration-500 group-hover:w-full" />
            </button>
            <button 
              onClick={() => router.push("/location")}
              className="uppercase tracking-widest text-xs font-bold text-gold-500 transition-colors duration-500 relative group flex items-center gap-2"
            >
              Confirm Analysis
              <div className="absolute -bottom-2 left-0 w-0 h-[1px] bg-gold-500 transition-all duration-500 group-hover:w-full" />
              <span className="text-lg leading-none group-hover:translate-x-1 transition-transform duration-500">→</span>
            </button>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
