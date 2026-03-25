/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { LayoutDashboard, Camera, MapPin, FileText, Settings, LogOut, Download } from "lucide-react";
import { api } from "@/lib/api";
import { signOut } from "next-auth/react";

export default function DashboardPage() {
  const router = useRouter();
  
  const [complaints, setComplaints] = useState<any[]>([]);
  const [stats, setStats] = useState({ total: 0, resolved: 0, pending: 0, inProgress: 0 });
  const [scoreData, setScoreData] = useState<any>(null);
  
  const [loadingComplaints, setLoadingComplaints] = useState(true);
  const [loadingScore, setLoadingScore] = useState(true);

  const fetchComplaints = useCallback(async () => {
    try {
      const res = await api.get("/api/v1/complaints");
      const list = res.complaints || [];
      setComplaints(list);
      
      const total = list.length;
      const resolved = list.filter((c:any) => c.status === "Resolved").length;
      const pending = list.filter((c:any) => c.status === "Pending" || c.status === "Review").length;
      const inProgress = list.filter((c:any) => c.status === "Assigned" || c.status === "In Progress").length;
      
      setStats({ total, resolved, pending, inProgress });
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingComplaints(false);
    }
  }, []);

  const fetchScore = useCallback(async () => {
    try {
      const res = await api.get("/api/v1/citizen/score");
      setScoreData(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingScore(false);
    }
  }, []);

  useEffect(() => {
    fetchComplaints();
    fetchScore();
    const interval = setInterval(fetchComplaints, 60000); // 60s polling
    return () => clearInterval(interval);
  }, [fetchComplaints, fetchScore]);

  const downloadPdf = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/v1/complaints/${id}/pdf`, {
        headers: {
          'Authorization': `Bearer ${document.cookie.replace(/(?:(?:^|.*;\s*)jwt\s*\=\s*([^;]*).*$)|^.*$/, "$1")}`
        }
      });
      if (!res.ok) throw new Error("PDF failed");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `complaint-${id}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert("Could not download PDF");
    }
  };

  const handleNewReport = async (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    
    // Attempt location fetch
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            await api.post("/api/v1/report/init", {
              lat: pos.coords.latitude,
              lng: pos.coords.longitude
            });
          } catch (e) {}
          window.location.href = "http://localhost:5678/form/ee9c4cfe-9635-4221-97bd-c20f962fb187";
        },
        () => {
          // location failed or denied, still redirect
          window.location.href = "http://localhost:5678/form/ee9c4cfe-9635-4221-97bd-c20f962fb187";
        },
        { timeout: 5000 }
      );
    } else {
      window.location.href = "http://localhost:5678/form/ee9c4cfe-9635-4221-97bd-c20f962fb187";
    }
  };

  const getScoreLetter = (score: number) => {
    if (score >= 90) return "S";
    if (score >= 80) return "A";
    if (score >= 60) return "B";
    if (score >= 40) return "C";
    return "D";
  };

  const scoreValue = scoreData?.score || 0;
  const dashOffset = 238 - (238 * (scoreValue / 100));

  return (
    <div className="min-h-screen flex bg-olive-900 relative overflow-hidden">
      
      {/* Sidebar */}
      <div className="w-64 border-r border-gold-border hidden lg:flex flex-col justify-between py-12 px-8 relative bg-olive-900 z-10">
        <div className="absolute bottom-0 left-0 -rotate-90 origin-bottom-left ml-4 mb-32 opacity-10">
          <span className="font-serif italic text-6xl text-gold-500 whitespace-nowrap">CIVICAI 2026</span>
        </div>

        <div className="z-10">
          <h2 className="font-serif text-2xl text-gold-500 italic mb-12 cursor-pointer" onClick={() => router.push("/")}>CivicAI</h2>
          <nav className="space-y-6">
            <a href="#" className="flex items-center gap-4 text-gold-500 uppercase tracking-widest text-[10px] font-bold group">
              <LayoutDashboard size={14} className="group-hover:scale-125 transition-transform" /> Dashboard
            </a>
            <a href="#" onClick={handleNewReport} className="flex items-center gap-4 text-cream-200 uppercase tracking-widest text-[10px] font-bold group hover:text-gold-500 transition-colors">
              <Camera size={14} className="group-hover:scale-125 transition-transform" /> New Input
            </a>
            <a href="/map" className="flex items-center gap-4 text-cream-200 uppercase tracking-widest text-[10px] font-bold group hover:text-gold-500 transition-colors">
              <MapPin size={14} className="group-hover:scale-125 transition-transform" /> Map View
            </a>
            <a href="#" className="flex items-center gap-4 text-cream-200 uppercase tracking-widest text-[10px] font-bold group hover:text-gold-500 transition-colors pointer-events-none opacity-50">
              <FileText size={14} className="group-hover:scale-125 transition-transform" /> History
            </a>
          </nav>
        </div>

        <div className="z-10 space-y-6">
          <a href="#" className="flex items-center gap-4 text-cream-200 uppercase tracking-widest text-[10px] font-bold group hover:text-gold-500 transition-colors pointer-events-none opacity-50">
            <Settings size={14} className="group-hover:scale-125 transition-transform" /> Settings
          </a>
          <button onClick={() => { document.cookie = "jwt=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;"; signOut({ callbackUrl: "/" }); }} className="w-full flex items-center gap-4 text-cream-200 uppercase tracking-widest text-[10px] font-bold group hover:text-error transition-colors bg-transparent border-none text-left cursor-pointer">
            <LogOut size={14} className="group-hover:scale-125 transition-transform" /> Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8 lg:p-16 overflow-y-auto h-screen relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="max-w-5xl mx-auto"
        >
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-gold-border pb-8 mb-12 gap-6">
            <div>
              <span className="uppercase tracking-widest text-cream-200 text-[10px] font-bold block mb-2">Welcome Back</span>
              <h1 className="font-serif text-4xl text-cream-100">Citizen Dashboard</h1>
            </div>
            <button onClick={handleNewReport} className="px-8 py-3 bg-gold-500 text-olive-900 font-bold uppercase tracking-widest text-xs rounded hover:bg-gold-400 transition-colors">New Report</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16 relative">
            
            {/* Stat Cards - Horizontal Strip Style */}
            <Card className="p-8 border-t-2 border-t-gold-500 relative group overflow-hidden bg-olive-800/80">
              <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity font-serif italic text-8xl text-gold-500">01</div>
              <h3 className="uppercase tracking-widest text-[10px] text-cream-200 font-bold mb-4">Total Handled</h3>
              {loadingComplaints ? <Skeleton className="h-12 w-16" /> : <p className="font-serif text-5xl text-gold-500">{stats.total}</p>}
            </Card>

            <Card className="p-8 border-t-2 border-t-success relative group overflow-hidden bg-olive-800/80">
              <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity font-serif italic text-8xl text-success">02</div>
              <h3 className="uppercase tracking-widest text-[10px] text-cream-200 font-bold mb-4">Resolved</h3>
              {loadingComplaints ? <Skeleton className="h-12 w-16" /> : <p className="font-serif text-5xl text-success">{stats.resolved}</p>}
            </Card>

            {/* Reliability Score Ring */}
            <Card className="p-8 flex items-center justify-between border border-gold-border group hover:border-gold-500 transition-colors bg-olive-800/80">
              {loadingScore ? <Skeleton className="h-20 w-full" /> : !scoreData ? (
                <div className="text-sm text-cream-200 italic font-serif">Start filing complaints to build your score</div>
              ) : (
                <>
                  <div>
                    <h3 className="uppercase tracking-widest text-[10px] text-cream-200 font-bold mb-2">Civic Score: {scoreData.score}</h3>
                    <p className="font-sans text-xl text-cream-100 mb-2">{scoreData.tier} Member</p>
                    <span className="text-xs text-gold-500">{scoreData.tier === 'Bronze' ? 'New Citizen' : 'High Reliability'}</span>
                  </div>
                  <div className="w-20 h-20 rounded-full border border-gold-border relative flex items-center justify-center shrink-0">
                    <svg className="absolute inset-0 w-full h-full -rotate-90">
                      <circle cx="40" cy="40" r="38" fill="none" stroke="rgba(201,184,130,0.2)" strokeWidth="2" />
                      <circle cx="40" cy="40" r="38" fill="none" stroke="#C9B882" strokeWidth="2" strokeDasharray="238" strokeDashoffset={dashOffset} className="transition-all duration-1000" />
                    </svg>
                    <span className="font-serif italic text-xl text-cream-100">{getScoreLetter(scoreData.score)}</span>
                  </div>
                </>
              )}
            </Card>
          </div>

          {/* Table */}
          <div>
            <h3 className="font-serif text-2xl text-cream-100 mb-6">Recent Records</h3>
            
            {loadingComplaints ? (
              <div className="space-y-4">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : complaints.length === 0 ? (
              <Card className="p-12 text-center bg-olive-800/50 border border-gold-border/50">
                <h3 className="font-serif text-2xl text-cream-100 mb-4">You haven&apos;t filed any complaints yet.</h3>
                <button onClick={handleNewReport} className="text-gold-500 uppercase tracking-widest text-xs font-bold hover:text-gold-400 transition-colors">
                  [ Report an Issue &rarr; ]
                </button>
              </Card>
            ) : (
              <div className="bg-olive-800/50 rounded-lg border border-gold-border p-6 overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[700px]">
                  <thead>
                    <tr>
                      <th className="uppercase tracking-widest text-[10px] text-cream-200 font-bold pb-4 border-b border-gold-border">Ref ID</th>
                      <th className="uppercase tracking-widest text-[10px] text-cream-200 font-bold pb-4 border-b border-gold-border">Category</th>
                      <th className="uppercase tracking-widest text-[10px] text-cream-200 font-bold pb-4 border-b border-gold-border">Location</th>
                      <th className="uppercase tracking-widest text-[10px] text-cream-200 font-bold pb-4 border-b border-gold-border">File Date</th>
                      <th className="uppercase tracking-widest text-[10px] text-cream-200 font-bold pb-4 border-b border-gold-border">Status</th>
                      <th className="uppercase tracking-widest text-[10px] text-cream-200 font-bold pb-4 border-b border-gold-border text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {complaints.map((c, i) => (
                      <tr key={i} className="group hover:bg-olive-800 transition-colors cursor-pointer border-b border-gold-border/50 last:border-0" onClick={() => router.push(`/track/${c._id}`)}>
                        <td className="py-4 font-mono text-xs text-gold-500">{c.refId}</td>
                        <td className="py-4 font-sans text-sm text-cream-100">{c.type}</td>
                        <td className="py-4 font-sans text-sm text-cream-200 max-w-[150px] truncate pr-4">{c.address || c.loc}</td>
                        <td className="py-4 text-xs font-serif italic text-cream-200">{new Date(c.createdAt || c.date).toLocaleDateString()}</td>
                        <td className="py-4">
                          <Badge color={c.status === "Resolved" ? "success" : c.status === "Pending" ? "warning" : "gold"}>{c.status}</Badge>
                        </td>
                        <td className="py-4 text-right flex items-center justify-end gap-4">
                          <button 
                            onClick={(e) => downloadPdf(e, c._id)}
                            className="text-cream-200 hover:text-gold-500 p-1 rounded-full bg-olive-900 border border-gold-border/30 opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Download PDF"
                          >
                            <Download size={14} />
                          </button>
                          <span className="text-gold-500 opacity-0 group-hover:opacity-100 transition-opacity font-sans text-sm">Review &rarr;</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
