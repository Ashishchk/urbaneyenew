/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function TrackPage({ params }: PageProps) {
  const router = useRouter();
  const resolvedParams = use(params);
  
  const [complaint, setComplaint] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchComplaint = async () => {
      try {
        const res = await api.get(`/api/v1/complaints/${resolvedParams.id}`);
        setComplaint(res);
      } catch (err: any) {
        setError(err.message || "Failed to load timeline");
      } finally {
        setLoading(false);
      }
    };
    
    fetchComplaint();
    const interval = setInterval(fetchComplaint, 60000); // 60s polling
    return () => clearInterval(interval);
  }, [resolvedParams.id]);

  // Derive stages from complaint status and history
  const buildTimeline = (c: any) => {
    if (!c) return [];
    
    const possibleStages = [
      { id: "Pending", title: "Complaint Initialized & AI Analyzed" },
      { id: "Review", title: "Duplicate Scan & Review" },
      { id: "Assigned", title: "Routing to Department" },
      { id: "In Progress", title: "Field Inspection / Work Started" },
      { id: "Resolved", title: "Rectified & Closed" }
    ];

    const currentStatus = c.status;
    const history = c.timeline || c.history || []; 
    // fallback to createdAt if no history exists for the first step
    
    let reachedCurrent = false;
    
    return possibleStages.map((stage) => {
      // Find timestamp in history
      const historyEvent = history.find((h:any) => h.status === stage.id);
      
      let statusState = "pending";
      if (!reachedCurrent) {
        if (currentStatus === stage.id) {
          statusState = "current";
          reachedCurrent = true;
        } else {
          statusState = "completed";
        }
      }

      // If it's the very first stage and we have no history, use createdAt
      let dateStr = historyEvent ? new Date(historyEvent.timestamp).toLocaleString() : "Pending";
      if (statusState === "completed" && !historyEvent && stage.id === "Pending") {
        dateStr = new Date(c.createdAt || c.date).toLocaleString();
      } else if (statusState === "current" && !historyEvent) {
        dateStr = new Date(c.updatedAt || c.date).toLocaleString();
      } else if (statusState === "completed" && !historyEvent) {
        dateStr = "Completed"; // Fallback if API didn't track this step
      }

      return {
        title: stage.title,
        date: dateStr,
        status: statusState
      };
    });
  };

  const stages = buildTimeline(complaint);

  return (
    <div className="min-h-screen p-8 md:p-24 bg-olive-900 flex justify-center relative overflow-hidden">
      
      {/* Background Watermark Faded */}
      <h1 className="absolute top-1/4 -right-20 rotate-90 text-[10vw] font-serif italic text-gold-500 opacity-5 pointer-events-none select-none tracking-tighter mix-blend-overlay">
        TRACKING
      </h1>

      <div className="w-full max-w-2xl z-10">
        <div className="mb-16">
          <Button variant="ghost" onClick={() => router.back()} className="mb-8 px-0 text-gold-500 hover:bg-transparent -ml-2">← Back</Button>
          <span className="uppercase tracking-widest text-[#A09880] text-[10px] font-bold block mb-4 flex items-center gap-2">
            Live Status {loading && <span className="animate-spin text-gold-500">↻</span>}
          </span>
          <h1 className="font-serif text-5xl md:text-6xl mb-4">Timeline</h1>
          {complaint && <p className="font-mono text-gold-500 text-lg">REF: {complaint.refId || resolvedParams.id}</p>}
        </div>

        {error && <div className="bg-error/10 border border-error p-4 text-error text-sm uppercase tracking-widest font-bold mb-8">{error}</div>}

        <div className="relative border-l border-gold-border ml-4 py-4 space-y-12">
          {loading && !complaint ? (
            Array.from({length: 4}).map((_, i) => (
              <div key={i} className="relative pl-12 space-y-2">
                <div className="absolute -left-[5px] top-1.5 w-[9px] h-[9px] rounded-full bg-olive-800 border border-gold-border" />
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-4 w-32" />
              </div>
            ))
          ) : stages.map((stage, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.15, duration: 0.8 }}
              className="relative pl-12"
            >
              {/* Node */}
              <div className={`absolute -left-[5px] top-1.5 w-[9px] h-[9px] rounded-full transition-all duration-1000 ${
                stage.status === 'completed' ? 'bg-gold-500' :
                stage.status === 'current' ? 'bg-warning shadow-[0_0_15px_rgba(196,136,58,0.8)] animate-pulse' :
                'bg-olive-800 border border-gold-border'
              }`} />

              <h3 className={`uppercase tracking-widest text-[10px] font-bold mb-1 ${
                stage.status === 'pending' ? 'text-cream-200' : 'text-cream-100'
              }`}>{stage.title}</h3>
              
              <p className={`font-serif italic text-sm ${
                stage.status === 'completed' ? 'text-gold-500' : 
                stage.status === 'current' ? 'text-warning' : 
                'text-olive-800'
              }`}>
                {stage.date}
              </p>
            </motion.div>
          ))}
        </div>
      </div>

    </div>
  );
}
