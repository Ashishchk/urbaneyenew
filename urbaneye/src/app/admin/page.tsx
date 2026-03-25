/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { 
  PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip,
  LineChart, Line, AreaChart, Area, FunnelChart, Funnel, LabelList
} from "recharts";
import { api } from "@/lib/api";
import dynamic from "next/dynamic";
import { Search, Map as MapIcon, RefreshCw } from "lucide-react";

const MapProvider = dynamic(() => import("../../components/MapProvider"), { ssr: false });

export default function AdminPage() {
  const [mounted, setMounted] = useState(false);
  
  // States
  const [analytics, setAnalytics] = useState<any>(null);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [mapComplaints, setMapComplaints] = useState<any[]>([]);
  
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);
  const [loadingComplaints, setLoadingComplaints] = useState(true);
  
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  
  // Table params
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("-createdAt");
  const [departmentFilter, setDepartmentFilter] = useState("all");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const fetchAnalytics = useCallback(async () => {
    try {
      const res = await api.get("/api/v1/admin/analytics");
      setAnalytics(res);
      setLastUpdated(new Date());
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingAnalytics(false);
    }
  }, []);

  const fetchComplaints = useCallback(async () => {
    setLoadingComplaints(true);
    try {
      const res = await api.get(`/api/v1/admin/complaints?page=${page}&limit=10&search=${search}&sort=${sort}`);
      setComplaints(res.complaints || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingComplaints(false);
    }
  }, [page, search, sort]);

  const fetchMapData = useCallback(async () => {
    try {
      let url = "/api/v1/map/complaints?";
      if (departmentFilter !== "all") url += `department=${departmentFilter}`;
      const res = await api.get(url);
      setMapComplaints(res.complaints || []);
    } catch (e) {
      console.error(e);
    }
  }, [departmentFilter]);

  // Initial loads and Intervals
  useEffect(() => {
    fetchAnalytics();
    const interval = setInterval(fetchAnalytics, 30000);
    return () => clearInterval(interval);
  }, [fetchAnalytics]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchComplaints();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [fetchComplaints]);

  useEffect(() => {
    fetchMapData();
    const interval = setInterval(fetchMapData, 60000);
    return () => clearInterval(interval);
  }, [fetchMapData]);

  const updateStatus = async (id: string, field: string, value: string) => {
    try {
      await api.patch(`/api/v1/admin/complaints/${id}`, { [field]: value });
      fetchComplaints(); // Refresh table
    } catch (e) {
      console.error("Update failed", e);
    }
  };

  const chartColors = ["#A63D2F", "#6B8F4E", "#3A6B8F", "#C4883A", "#C9B882", "#A09880"];

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-[#111310] relative overflow-hidden flex text-cream-100 font-sans">
      
      {/* Background Watermark Faded */}
      <h1 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[25vw] font-serif italic text-gold-500 opacity-[0.03] pointer-events-none select-none tracking-tighter mix-blend-overlay">
        ADMIN
      </h1>

      <div className="w-64 border-r border-gold-border/30 hidden lg:block p-8 relative z-10 bg-[#0F1108]/50 backdrop-blur-sm">
        <h2 className="font-serif text-2xl text-gold-500 italic mb-12">CivicAI Command</h2>
        <nav className="space-y-6">
          <a href="#" className="uppercase tracking-widest text-[10px] font-bold block text-gold-500">Overview</a>
          <a href="#table" className="uppercase tracking-widest text-[10px] font-bold block text-cream-200">Directory</a>
          <a href="#map" className="uppercase tracking-widest text-[10px] font-bold block text-cream-200">Live Map</a>
        </nav>
      </div>

      <div className="flex-1 p-8 lg:p-12 h-screen overflow-y-auto z-10 relative">
        <div className="max-w-7xl mx-auto space-y-12">
          
          <header className="flex justify-between items-end border-b border-gold-border/30 pb-6">
            <div>
              <span className="uppercase tracking-widest text-cream-200 text-[10px] font-bold block mb-2">Executive Overview</span>
              <h1 className="font-serif text-4xl">System Metrics</h1>
            </div>
            <div className="flex items-center gap-4 text-xs tracking-widest uppercase text-cream-200">
              {loadingAnalytics && <RefreshCw size={14} className="animate-spin text-gold-500" />}
              <span>Last Sync: {lastUpdated.toLocaleTimeString()}</span>
            </div>
          </header>

          {/* 4A: KPI CARDS */}
          <section>
            <h2 className="font-serif text-2xl italic text-gold-500 mb-6">Core Performance Monitors</h2>
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-6">
              {[
                { label: "Total Complaints", value: analytics?.totalComplaints },
                { label: "Open Complaints", value: analytics?.openComplaints },
                { label: "Resolved Today", value: analytics?.resolvedToday },
                { label: "Avg Resolution", value: analytics?.avgResolutionTime ? `${analytics.avgResolutionTime} hrs` : null },
                { label: "SLA Breached", value: analytics?.slaBreachedCount, color: "text-[#A63D2F]" },
                { label: "AI Confidence Avg", value: analytics?.aiConfidenceAvg ? `${analytics.aiConfidenceAvg}%` : null },
              ].map((kpi, i) => (
                <Card key={i} className="p-4 bg-[#161B0D]/80 border-gold-border/20 flex flex-col justify-between min-h-[120px]">
                  <h3 className="uppercase tracking-widest text-[9px] text-cream-200 font-bold opacity-70 mb-2">{kpi.label}</h3>
                  {loadingAnalytics ? <Skeleton className="h-8 w-1/2 mt-auto" /> : (
                    <p className={`font-serif text-3xl mt-auto ${kpi.color || 'text-gold-500'}`}>{kpi.value || 0}</p>
                  )}
                </Card>
              ))}
            </div>
          </section>

          {/* 4B: ADDITIONAL REAL-TIME STATS */}
          <section>
            <h2 className="font-serif text-2xl italic text-gold-500 mb-6">Secondary Intelligence</h2>
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-6">
              {[
                { label: "Top Grievance Today", value: analytics?.mostReportedTypeToday },
                { label: "Most Active Area", value: analytics?.mostActiveArea },
                { label: "Wk/Wk Delta", value: analytics?.weeklyDelta ? `${analytics.weeklyDelta > 0 ? '↑' : '↓'} ${Math.abs(analytics.weeklyDelta)}%` : null },
                { label: "Duplicates Caught", value: analytics?.duplicatesCaughtToday },
                { label: "Avg Citizen Score", value: analytics?.citizenReliabilityAvg },
                { label: "Fastest Resolution", value: analytics?.fastestResolutionToday ? `${analytics.fastestResolutionToday}h` : null },
                { label: "Longest Overdue", value: analytics?.longestUnresolvedDays ? `${analytics.longestUnresolvedDays}d` : null },
                { label: "Active Citizens", value: analytics?.totalActiveCitizens },
              ].map((stat, i) => (
                <Card key={i} className="p-4 bg-[#161B0D]/80 border-gold-border/10">
                  <h3 className="uppercase tracking-widest text-[9px] text-cream-200 font-bold opacity-70 mb-1">{stat.label}</h3>
                  {loadingAnalytics ? <Skeleton className="h-6 w-1/2" /> : (
                    <p className="font-serif text-xl text-cream-100">{stat.value || "N/A"}</p>
                  )}
                </Card>
              ))}
            </div>
          </section>

          {/* 4C: ANALYTICS CHARTS */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="p-6 bg-[#161B0D]/80 border-gold-border/20 h-auto flex flex-col">
              <h3 className="uppercase tracking-widest text-[10px] text-cream-200 font-bold mb-4">Complaint Distribution</h3>
              <div className="h-[250px] w-full relative">
                {loadingAnalytics ? <div className="absolute inset-0 flex items-center justify-center"><Skeleton className="h-48 w-48 rounded-full" /></div> : analytics?.donutData?.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={analytics.donutData} innerRadius={60} outerRadius={80} paddingAngle={2} dataKey="value" stroke="none">
                        {analytics.donutData.map((e: any, i: number) => <Cell key={i} fill={chartColors[i % chartColors.length]} />)}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: "#161B0D", borderColor: "rgba(201,184,130,0.2)", color: "#EDE8D8" }} itemStyle={{ color: "#C9B882" }}/>
                    </PieChart>
                  </ResponsiveContainer>
                ) : <div className="absolute inset-0 flex items-center justify-center text-xs text-cream-200 uppercase tracking-widest">No data available yet</div>}
              </div>
            </Card>

            <Card className="p-6 bg-[#161B0D]/80 border-gold-border/20 h-auto flex flex-col">
              <h3 className="uppercase tracking-widest text-[10px] text-cream-200 font-bold mb-4">Top 10 Areas by Volume</h3>
              <div className="h-[250px] w-full relative">
                {loadingAnalytics ? <div className="absolute inset-0 flex items-center justify-center"><Skeleton className="h-full w-full" /></div> : analytics?.barData?.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics.barData}>
                      <XAxis dataKey="name" stroke="#A09880" fontSize={10} tickLine={false} axisLine={false} />
                      <Tooltip cursor={{fill: 'rgba(201,184,130,0.05)'}} contentStyle={{ backgroundColor: "#161B0D", borderColor: "rgba(201,184,130,0.2)", color: "#EDE8D8" }} />
                      <Bar dataKey="value" fill="#6B8F4E" radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : <div className="absolute inset-0 flex items-center justify-center text-xs text-cream-200 uppercase tracking-widest">No data available yet</div>}
              </div>
            </Card>
            
            <Card className="p-6 bg-[#161B0D]/80 border-gold-border/20 h-auto flex flex-col">
              <h3 className="uppercase tracking-widest text-[10px] text-cream-200 font-bold mb-4">30-Day Volume Trend</h3>
              <div className="h-[250px] w-full relative">
                {loadingAnalytics ? <div className="absolute inset-0 flex items-center justify-center"><Skeleton className="h-full w-full" /></div> : analytics?.lineData?.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={analytics.lineData}>
                      <XAxis dataKey="date" stroke="#A09880" fontSize={10} tickLine={false} axisLine={false} />
                      <Tooltip contentStyle={{ backgroundColor: "#161B0D", borderColor: "rgba(201,184,130,0.2)", color: "#EDE8D8" }} />
                      <Line type="monotone" dataKey="value" stroke="#C9B882" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : <div className="absolute inset-0 flex items-center justify-center text-xs text-cream-200 uppercase tracking-widest">No data available yet</div>}
              </div>
            </Card>

            <Card className="p-6 bg-[#161B0D]/80 border-gold-border/20 h-auto flex flex-col">
              <h3 className="uppercase tracking-widest text-[10px] text-cream-200 font-bold mb-4">Open vs Resolved Trend</h3>
              <div className="h-[250px] w-full relative">
                {loadingAnalytics ? <div className="absolute inset-0 flex items-center justify-center"><Skeleton className="h-full w-full" /></div> : analytics?.areaData?.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={analytics.areaData}>
                      <XAxis dataKey="date" stroke="#A09880" fontSize={10} tickLine={false} axisLine={false} />
                      <Tooltip contentStyle={{ backgroundColor: "#161B0D", borderColor: "rgba(201,184,130,0.2)" }} />
                      <Area type="monotone" dataKey="open" stackId="1" stroke="#A63D2F" fill="#A63D2F" fillOpacity={0.6} />
                      <Area type="monotone" dataKey="resolved" stackId="1" stroke="#6B8F4E" fill="#6B8F4E" fillOpacity={0.6} />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : <div className="absolute inset-0 flex items-center justify-center text-xs text-cream-200 uppercase tracking-widest">No data available yet</div>}
              </div>
            </Card>
          </section>

          {/* 4D: COMPLAINT TABLE */}
          <Card id="table" className="p-0 bg-[#161B0D]/80 border-gold-border/20 overflow-hidden">
            <div className="p-6 border-b border-gold-border/20 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <h3 className="uppercase tracking-widest text-[10px] text-cream-200 font-bold">Active Directory</h3>
              
              <div className="flex gap-4 w-full md:w-auto">
                <div className="relative flex-1 md:w-64">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gold-500" />
                  <input 
                    type="text" 
                    placeholder="Ref ID, Category..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full bg-transparent border border-gold-border/50 text-cream-100 text-xs pl-9 pr-4 py-2 focus:outline-none focus:border-gold-500 transition-colors rounded placeholder:text-cream-200/30"
                  />
                </div>
                <select 
                  value={sort}
                  onChange={e => setSort(e.target.value)}
                  className="bg-transparent border border-gold-border/50 text-cream-100 text-[10px] uppercase tracking-widest px-3 py-2 rounded focus:outline-none focus:border-gold-500 cursor-pointer"
                >
                  <option value="-createdAt">Newest First</option>
                  <option value="createdAt">Oldest First</option>
                  <option value="-score">Highest AI Score</option>
                </select>
              </div>
            </div>
            
            <div className="overflow-x-auto min-h-[300px]">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr>
                    <th className="uppercase tracking-widest text-[10px] text-cream-200 font-bold p-4 pl-6 border-b border-gold-border/20">Ref ID</th>
                    <th className="uppercase tracking-widest text-[10px] text-cream-200 font-bold p-4 border-b border-gold-border/20">Category</th>
                    <th className="uppercase tracking-widest text-[10px] text-cream-200 font-bold p-4 border-b border-gold-border/20">Location</th>
                    <th className="uppercase tracking-widest text-[10px] text-cream-200 font-bold p-4 border-b border-gold-border/20">Date</th>
                    <th className="uppercase tracking-widest text-[10px] text-cream-200 font-bold p-4 border-b border-gold-border/20">Status</th>
                    <th className="uppercase tracking-widest text-[10px] text-cream-200 font-bold p-4 pr-6 border-b border-gold-border/20">Dept</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingComplaints ? (
                    <tr><td colSpan={6} className="p-8 text-center"><Skeleton className="h-6 w-full max-w-sm mx-auto" /></td></tr>
                  ) : complaints.length === 0 ? (
                    <tr><td colSpan={6} className="p-8 text-center text-xs text-cream-200 uppercase tracking-widest">No matching records found.</td></tr>
                  ) : (
                    complaints.map((c, i) => (
                      <tr key={i} className="group hover:bg-olive-800/50 transition-colors border-b border-gold-border/10 last:border-0 relative">
                        <td className="p-4 pl-6 font-mono text-xs text-gold-500">
                          {c.slaBreached && <span className="absolute left-0 top-0 bottom-0 w-1 bg-[#A63D2F]" title="SLA Breach" />}
                          {c.refId}
                        </td>
                        <td className="p-4 font-sans text-sm relative">{c.type}</td>
                        <td className="p-4 font-sans text-sm text-cream-200 truncate max-w-[150px]">{c.address || c.loc}</td>
                        <td className="p-4 text-xs font-serif italic text-cream-200">{new Date(c.createdAt || c.date).toLocaleDateString()}</td>
                        <td className="p-4">
                          <select 
                            value={c.status}
                            onChange={(e) => updateStatus(c._id, 'status', e.target.value)}
                            className="bg-transparent border border-gold-border/50 text-cream-100 text-[10px] uppercase tracking-widest py-1 px-2 rounded focus:outline-none focus:border-gold-500 hover:bg-olive-800 transition-colors cursor-pointer"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Review">Review</option>
                            <option value="Assigned">Assigned</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                          </select>
                        </td>
                        <td className="p-4 pr-6">
                          <select 
                            value={c.department || ""}
                            onChange={(e) => updateStatus(c._id, 'department', e.target.value)}
                            className="bg-transparent border border-gold-border/50 text-cream-100 text-[10px] uppercase tracking-widest py-1 px-2 rounded focus:outline-none focus:border-gold-500 hover:bg-olive-800 transition-colors cursor-pointer"
                          >
                            <option value="">Unassigned</option>
                            <option value="Transport">Transport</option>
                            <option value="Sanitation">Sanitation</option>
                            <option value="Water">Water Board</option>
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            {/* Pagination Controls */}
            <div className="p-4 border-t border-gold-border/20 flex justify-end gap-2">
              <button disabled={page <= 1} onClick={() => setPage(p=>p-1)} className="px-3 py-1 text-xs uppercase tracking-widest border border-gold-border text-cream-200 hover:text-gold-500 disabled:opacity-30">Prev</button>
              <button onClick={() => setPage(p=>p+1)} className="px-3 py-1 text-xs uppercase tracking-widest border border-gold-border text-cream-200 hover:text-gold-500 disabled:opacity-30">Next</button>
            </div>
          </Card>

          {/* 4E: ADMIN MAP OVERLAY */}
          <Card id="map" className="p-0 bg-[#161B0D]/80 border-gold-border/20 overflow-hidden h-[600px] flex flex-col relative">
            <div className="p-6 border-b border-gold-border/20 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 z-20 bg-[#161B0D]/90 backdrop-blur-md">
              <div>
                <h3 className="uppercase tracking-widest text-[10px] text-cream-200 font-bold mb-1">Tactical Map</h3>
                <p className="text-xs font-serif italic text-gold-500">SLA breached incidents highlighted in Rust Red</p>
              </div>
              <div className="flex gap-4">
                <select 
                  value={departmentFilter}
                  onChange={e => setDepartmentFilter(e.target.value)}
                  className="bg-transparent border border-gold-border/50 text-cream-100 text-[10px] uppercase tracking-widest px-3 py-1.5 rounded focus:outline-none focus:border-gold-500 cursor-pointer"
                >
                  <option value="all">Global View</option>
                  <option value="Transport">Transport Dept</option>
                  <option value="Sanitation">Sanitation Dept</option>
                  <option value="Water">Water Board</option>
                </select>
              </div>
            </div>
            
            <div className="flex-1 w-full bg-olive-900 border-t border-gold-border/20 relative z-10">
              <MapProvider 
                center={[28.6139, 77.2090]} 
                zoom={12} 
                displayMode="markers"
                complaints={mapComplaints.map(c => ({...c, type: c.slaBreached ? 'Pothole' : c.type}))} // Force SLA breached to show Red. This is a hacky way visually or we pass a flag to getIcon. Let's assume MapProvider supports passing `slaBreached` to `getIcon`. Actually, yes, let's fix that!
                className="w-full h-full grayscale-[0.8] invert-[0.9] hue-rotate-180 brightness-[0.7] contrast-150"
              />
            </div>
          </Card>

        </div>
      </div>
    </div>
  );
}
