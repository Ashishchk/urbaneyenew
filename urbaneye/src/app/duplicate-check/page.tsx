"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Divider } from "@/components/ui/Divider";

export default function DuplicateCheckPage() {
  const router = useRouter();
  const [scanning, setScanning] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setScanning(false);
    }, 4000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-olive-900">
      
      {/* Background Radar Animation */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
        <motion.div
          animate={{ scale: [1, 2.5, 4], opacity: [0.8, 0.2, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
          className="absolute w-64 h-64 border border-gold-500 rounded-full"
        />
        <motion.div
          animate={{ scale: [1, 2.5, 4], opacity: [0.8, 0.2, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear", delay: 2 }}
          className="absolute w-64 h-64 border border-gold-400 rounded-full"
        />
        <div className="absolute w-[500px] h-[500px] bg-warning/5 rounded-full blur-[100px]" />
      </div>

      <div className="w-full max-w-2xl relative z-10">
        <AnimatePresence mode="wait">
          {scanning ? (
            <motion.div
              key="scanning"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center"
            >
              <h2 className="font-serif text-5xl mb-6">Scanning Radius</h2>
              <p className="tracking-widest uppercase text-xs text-cream-200">Checking for duplicate infrastructure reports within 0.5 miles...</p>
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1 }}
              className="flex flex-col text-center"
            >
              <div className="mb-12">
                <span className="text-warning uppercase tracking-widest text-[10px] font-bold block mb-4">Notice</span>
                <h2 className="font-serif text-5xl italic text-warning">Similar Reports Found</h2>
              </div>

              <div className="text-left space-y-4 mb-12">
                <p className="uppercase tracking-widest text-[10px] text-cream-200 mb-6 border-b border-gold-border pb-4">Recent open complaints near 120 Broadway:</p>
                
                {[1, 2].map((item) => (
                  <Card key={item} className="p-5 border-l-2 border-l-warning flex justify-between items-center group cursor-pointer hover:bg-olive-800 transition-colors duration-500">
                    <div>
                      <h4 className="font-sans font-bold text-cream-100 uppercase tracking-widest text-[10px] mb-1">Pothole / Surface Damage</h4>
                      <p className="text-cream-200 text-xs">Reported 2 days ago • Distance: 0.1mi</p>
                    </div>
                    <span className="text-gold-500 opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                  </Card>
                ))}
              </div>

              <Divider hideStar className="mb-8" />

              <div className="flex items-center gap-6 justify-center">
                <Button variant="ghost" className="text-warning" onClick={() => router.push("/review")}>My Issue is Different</Button>
                <Button onClick={() => router.push("/dashboard")}>Attach to Existing</Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
