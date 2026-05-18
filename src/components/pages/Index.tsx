"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Sparkles, Shield, Brain, BarChart3, Map, Users, Bell, 
  Database, Lock, ChevronRight, CheckCircle2,
  Activity, Zap, User, Star, AlertCircle, ShieldCheck,
  FileText, Send
} from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { getIssueStats } from "@/lib/mock-data";

const CAPABILITIES = [
  { icon: Brain, title: "AI-Powered Validation", desc: "Smart image analysis rejects irrelevant uploads and auto-fills issue metadata, reducing noise and improving report quality." },
  { icon: ShieldCheck, title: "Trust-Based Governance", desc: "Dynamic trust scoring rewards valid contributions and penalizes misuse, ensuring a healthy, self-regulating campus community." },
  { icon: BarChart3, title: "Operational Analytics", desc: "Real-time dashboards with building-wise heatmaps, resolution trends, and category breakdowns for full campus intelligence." },
  { icon: Map, title: "3D Infrastructure Heatmap", desc: "Visual campus infrastructure overlaid with issue concentration data — identify hotspots before they become crises." },
  { icon: Users, title: "Role-Based Access Control", desc: "7 distinct roles with scoped permissions — students, hostellers, supervisors, staff, wardens, admins, and developers." },
  { icon: Bell, title: "Real-Time Notifications", desc: "Instant alerts across all roles with targeted delivery, read tracking, and escalation triggers throughout the issue lifecycle." },
  { icon: Database, title: "Multi-Campus Architecture", desc: "One shared platform, strict campus isolation. Every campus operates independently within the same infrastructure." },
  { icon: Lock, title: "Row-Level Security", desc: "Database-enforced campus isolation ensures no cross-campus data leakage under any condition, at every query level." },
];

const DEMO_ROLES = [
  { role: "Student", email: "student@demo.campusvoice.app", color: "text-blue-500", bg: "bg-blue-500" },
  { role: "Hosteller", email: "hosteller@demo.campusvoice.app", color: "text-green-500", bg: "bg-green-500" },
  { role: "Academic Supervisor", email: "faculty@demo.campusvoice.app", color: "text-orange-500", bg: "bg-orange-500" },
  { role: "Staff", email: "staff@demo.campusvoice.app", color: "text-slate-400", bg: "bg-slate-400" },
  { role: "Warden", email: "warden@demo.campusvoice.app", color: "text-orange-600", bg: "bg-orange-600" },
  { role: "Admin", email: "admin@demo.campusvoice.app", color: "text-red-500", bg: "bg-red-500" },
  { role: "Developer", email: "developer@demo.campusvoice.app", color: "text-purple-500", bg: "bg-purple-500" },
];

const ROLES_LIST = [
  { name: "Developer", desc: "Campus creation, structural setup, system governance" },
  { name: "Admin", desc: "Full campus control — users, reports, analytics, settings" },
  { name: "Warden", desc: "Hostel supervisory authority and community issue review" },
  { name: "Academic Supervisor", desc: "Academic area oversight, escalation, and governance" },
  { name: "Staff", desc: "Issue resolution with separate campus and hostel queues" },
  { name: "Hosteller", desc: "Campus + hostel reporting with community validation" },
  { name: "Student", desc: "Campus reporting, community feed, leaderboard participation" },
];

const HeroImageMockup = ({ stats }: { stats: any }) => (
  <motion.div 
    initial={{ opacity: 0, x: 50 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ duration: 0.8, delay: 0.2 }}
    className="relative w-full max-w-xl mx-auto lg:ml-auto select-none mt-16 md:mt-0"
  >
    {/* Background glow */}
    <div className="absolute top-10 left-10 w-full h-full bg-blue-500/10 blur-[100px] rounded-full z-0" />
    
    <div className="relative z-10 bg-[#0B1120] border border-slate-800 rounded-xl overflow-visible shadow-2xl flex flex-col font-sans">
      {/* App Bar */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-800 bg-[#0F172A]/50 rounded-t-xl text-sm text-slate-300 font-medium">
        <div className="h-5 w-5 rounded bg-blue-600 flex items-center justify-center">
          <Database className="h-3 w-3 text-white" />
        </div>
        CampusVoice <span className="text-slate-500">— Admin Command</span>
      </div>

      <div className="p-5 flex flex-col gap-4">
        {/* Top metrics */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-[#151E32] border border-slate-800 rounded-lg p-3 text-center">
            <div className="text-red-400 text-2xl font-bold">{stats?.byStatus?.submitted || 24}</div>
            <div className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-semibold">Open Issues</div>
          </div>
          <div className="bg-[#151E32] border border-slate-800 rounded-lg p-3 text-center">
            <div className="text-emerald-500 text-2xl font-bold">{stats?.byStatus?.resolved || 187}</div>
            <div className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-semibold">Resolved</div>
          </div>
          <div className="bg-[#151E32] border border-slate-800 rounded-lg p-3 text-center flex flex-col justify-center items-center">
             <div className="text-slate-400 text-sm font-semibold">In Progress</div>
          </div>
        </div>

        {/* Active Issues List */}
        <div className="flex flex-col gap-1">
          <div className="flex justify-between items-center px-1 mb-1">
            <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Active Issues</div>
            <div className="text-[10px] text-blue-500 font-bold uppercase tracking-widest">Campus</div>
          </div>
          
          <div className="bg-[#151E32]/50 border border-slate-800 rounded-lg p-3 flex flex-col gap-1">
            <div className="flex justify-between font-medium text-sm text-slate-200">
              <span>Broken AC — <span className="text-slate-400 text-xs">Lab 204</span></span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-yellow-500/20 text-yellow-500 border border-yellow-500/20">In Progress</span>
            </div>
            <div className="flex justify-between items-center">
               <span className="text-xs text-slate-500">Science Block <span className="text-red-400 font-semibold ml-1">High</span></span>
               <span className="text-xs text-slate-400 flex items-center gap-1">↑ 23</span>
            </div>
          </div>

          <div className="bg-[#151E32]/80 border border-blue-900/50 rounded-lg p-3 flex flex-col gap-1 relative overflow-hidden">
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500" />
            <div className="flex justify-between font-medium text-sm text-slate-200">
              <span>Water Leak — <span className="text-slate-400 text-xs">Floor 3</span></span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-500 border border-emerald-500/20">Community Supported</span>
            </div>
            <div className="flex justify-between items-center">
               <span className="text-xs text-slate-500">Hostel A <span className="text-red-500 font-bold ml-1">Critical</span></span>
               <span className="text-xs text-slate-400 flex items-center gap-1">↑ 47</span>
            </div>
          </div>

          <div className="bg-[#151E32]/50 border border-slate-800 rounded-lg p-3 flex flex-col gap-1">
            <div className="flex justify-between font-medium text-sm text-slate-200">
              <span>Projector Malfunction</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/20 text-blue-500 border border-blue-500/20">Assigned</span>
            </div>
            <div className="flex justify-between items-center">
               <span className="text-xs text-slate-500">Main Block <span className="text-yellow-500 font-semibold ml-1">Medium</span></span>
               <span className="text-xs text-slate-400 flex items-center gap-1">↑ 11</span>
            </div>
          </div>
        </div>

        {/* Heatmap */}
        <div className="mt-2">
          <div className="flex justify-between items-center px-1 mb-2">
            <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Issue Heatmap</div>
            <Map className="h-3 w-3 text-slate-500" />
          </div>
          <div className="grid grid-cols-6 gap-1.5 opacity-90">
             {/* Creating a pseudo heatmap block pattern matching the screenshot */}
             <div className="h-4 bg-[#1E293B] rounded-[2px]" />
             <div className="h-4 bg-yellow-600 rounded-[2px]" />
             <div className="h-4 bg-yellow-600 rounded-[2px]" />
             <div className="h-4 bg-[#1E293B] rounded-[2px]" />
             <div className="h-4 bg-yellow-600 rounded-[2px]" />
             <div className="h-4 bg-yellow-600 rounded-[2px]" />
             
             <div className="h-4 bg-blue-600 rounded-[2px]" />
             <div className="h-4 bg-yellow-600 rounded-[2px]" />
             <div className="h-4 bg-red-600 rounded-[2px]" />
             <div className="h-4 bg-blue-600 rounded-[2px]" />
             <div className="h-4 bg-red-600 rounded-[2px]" />
             <div className="h-4 bg-yellow-600 rounded-[2px]" />
             
             <div className="h-4 bg-[#1E293B] rounded-[2px]" />
             <div className="h-4 bg-[#1E293B] rounded-[2px]" />
             <div className="h-4 bg-[#1E293B] rounded-[2px]" />
             <div className="h-4 bg-red-600 rounded-[2px]" />
             <div className="h-4 bg-red-600 rounded-[2px]" />
             <div className="h-4 bg-red-600 rounded-[2px]" />
          </div>
        </div>
      </div>
    </div>

    {/* Floating Toast Notification */}
    <motion.div 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1, type: "spring" }}
      className="absolute -top-6 -right-12 z-20 bg-[#151E32]/80 backdrop-blur-xl border border-slate-700 p-4 rounded-xl shadow-2xl flex items-start gap-3 w-72"
    >
      <div className="mt-0.5 h-6 w-6 rounded-full bg-red-500/20 border border-red-500/30 flex items-center justify-center flex-shrink-0">
        <AlertCircle className="h-3 w-3 text-red-400" />
      </div>
      <div>
        <div className="text-sm font-bold text-slate-200">Critical Issue Escalated</div>
        <div className="text-xs text-slate-400 mt-0.5">Water leak reached support threshold</div>
      </div>
    </motion.div>

    {/* Floating Trust Score Badge */}
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.2, type: "spring" }}
      className="absolute -bottom-8 -left-8 z-20 bg-[#151E32]/90 backdrop-blur-xl border border-slate-700 py-3 px-4 rounded-xl shadow-2xl flex items-center gap-3"
    >
      <Star className="h-5 w-5 text-yellow-500 fill-yellow-500/20" />
      <div className="pr-4">
        <div className="text-xs font-bold text-slate-200">Trust Score</div>
        <div className="text-[10px] text-slate-400">Arjun Kumar: <span className="text-slate-300">84 pts</span></div>
      </div>
    </motion.div>
  </motion.div>
);

export default function Index() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const stats = getIssueStats();
  const activeStats = mounted ? stats : {
    byStatus: { submitted: 24, resolved: 187 }
  };

  return (
    <div className="min-h-screen bg-[#050A14] text-slate-200 overflow-x-hidden selection:bg-blue-500/30 font-sans relative">
      {/* Universal Dark Grid Background */}
      <div className="fixed inset-0 z-0 pointer-events-none bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:32px_32px]" />
      
      {/* Nav */}
      <nav className="relative z-50 flex items-center justify-between px-6 md:px-12 py-5 top-0 w-full max-w-[1400px] mx-auto">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Database className="h-4 w-4 text-white" />
          </div>
          <span className="text-lg font-bold text-slate-100 tracking-tight">
            CampusVoice
          </span>
        </div>
        
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-400">
          <Link href="#features" className="hover:text-slate-100 transition-colors">Features</Link>
          <Link href="#how-it-works" className="hover:text-slate-100 transition-colors">How It Works</Link>
          <Link href="#roles" className="hover:text-slate-100 transition-colors">Roles</Link>
        </div>

        <div className="flex items-center">
          <Link href="/login">
            <Button className="rounded-lg px-6 h-9 font-semibold text-sm bg-blue-600 hover:bg-blue-700 text-white transition-all shadow-lg shadow-blue-500/20 border-0 flex items-center gap-1">
              Sign In <ChevronRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 w-full max-w-[1400px] mx-auto px-6 md:px-12 pt-16 md:pt-24 pb-32 flex flex-col lg:flex-row items-center gap-12 lg:gap-8">
        <div className="w-full lg:w-[50%] flex flex-col items-start text-left">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <Badge className="bg-[#151E32] text-blue-400 border border-blue-500/30 px-3 py-1.5 rounded-full text-xs font-semibold gap-1.5 mb-6 shadow-sm">
              <Zap className="h-3 w-3" /> AI-Powered Smart Campus Governance
            </Badge>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}
            className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.05] mb-6 text-slate-100"
          >
            Infrastructure.<br />
            <span className="text-blue-500 font-extrabold pb-2">Intelligently</span><br />
            Governed.
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg md:text-xl text-slate-400 max-w-lg mb-6 leading-relaxed font-medium"
          >
            One AI-powered platform for Campuses, Smart Cities, and Industrial Plants. Report issues via WhatsApp, enforce SLA penalties, and prevent fake resolutions with multi-lock verification.
          </motion.p>

          {/* WhatsApp Bot Callout */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ duration: 0.5, delay: 0.25 }}
            className="w-full max-w-lg mb-10 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-start gap-3.5"
          >
            <div className="h-10 w-10 shrink-0 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 fill-current" viewBox="0 0 448 512">
                <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3 18.7-68.1-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"/>
              </svg>
            </div>
            <div>
              <p className="text-xs font-black text-emerald-400 uppercase tracking-widest">WhatsApp Bot Active</p>
              <p className="text-xs text-slate-300 font-medium leading-relaxed mt-1">
                Integrated WhatsApp Interface! Send an image with <span className="font-mono text-emerald-300 bg-emerald-500/10 px-1 py-0.5 rounded font-black">#report</span> to instantly trigger deep computer vision analysis and log live incidents.
              </p>
            </div>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto mb-16"
          >
            <Link href="/login?domain=campus">
              <Button className="w-full sm:w-auto h-12 px-6 rounded-lg bg-[#151E32]/80 border border-slate-700 hover:bg-blue-600 hover:border-blue-500 text-slate-200 hover:text-white font-semibold text-sm gap-2 shadow-xl transition-all">
                <Database className="h-4 w-4 text-blue-400 group-hover:text-white" /> Campus Module
              </Button>
            </Link>
            <Link href="/login?domain=city">
              <Button className="w-full sm:w-auto h-12 px-6 rounded-lg bg-[#151E32]/80 border border-slate-700 hover:bg-emerald-600 hover:border-emerald-500 text-slate-200 hover:text-white font-semibold text-sm gap-2 shadow-xl transition-all">
                <Map className="h-4 w-4 text-emerald-400 group-hover:text-white" /> Smart City Module
              </Button>
            </Link>
            <Link href="/login?domain=industry">
              <Button className="w-full sm:w-auto h-12 px-6 rounded-lg bg-[#151E32]/80 border border-slate-700 hover:bg-orange-600 hover:border-orange-500 text-slate-200 hover:text-white font-semibold text-sm gap-2 shadow-xl transition-all">
                <Activity className="h-4 w-4 text-orange-400 group-hover:text-white" /> Industry Module
              </Button>
            </Link>
          </motion.div>

          {/* Stats Bar */}
          <motion.div 
             initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 1 }}
             className="flex flex-wrap items-center gap-x-8 gap-y-4 text-sm font-semibold text-slate-400"
          >
            <div className="flex items-center gap-2"><Users className="h-4 w-4 text-blue-500" /> <span className="text-slate-100 text-lg">7</span> User Roles</div>
            <div className="flex items-center gap-2"><Activity className="h-4 w-4 text-blue-500" /> <span className="text-slate-100 text-lg">11</span> Issue States</div>
            <div className="flex items-center gap-2"><Map className="h-4 w-4 text-blue-500" /> <span className="text-slate-100 text-xl font-system">∞</span> Campuses</div>
            <div className="w-full h-px bg-slate-800/50 my-2 hidden sm:block" />
            <div className="flex items-center gap-2 w-full mt-2"><Shield className="h-5 w-5 text-blue-500" /> <span className="text-slate-100 text-xl font-bold">100%</span> Isolated</div>
          </motion.div>
        </div>

        <div className="w-full lg:w-[50%] relative">
          <HeroImageMockup stats={activeStats} />
        </div>
      </section>

      {/* Platform Capabilities */}
      <section id="features" className="relative z-10 px-6 md:px-12 py-24 w-full max-w-[1400px] mx-auto border-t border-slate-800/50">
        <div className="flex flex-col items-center text-center mb-16">
          <Badge className="bg-[#151E32] hover:bg-[#151E32] text-slate-300 border border-slate-700 px-4 py-1.5 rounded-full text-xs font-semibold mb-6 uppercase tracking-widest">
            Platform Capabilities
          </Badge>
          <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-6 text-slate-100">
            Built for Real <span className="text-blue-500">Campus Operations</span>
          </h2>
          <p className="text-slate-400 font-medium text-lg max-w-2xl mx-auto leading-relaxed">
            Every feature is designed for institutional-grade governance, not just simple issue tracking.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
          {CAPABILITIES.map((f, i) => (
            <motion.div 
              key={i} 
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} transition={{ duration: 0.4, delay: i * 0.05 }}
              className="p-8 rounded-[32px] bg-[#0B1120]/50 backdrop-blur-sm border border-slate-800 hover:border-blue-500/50 transition-all group flex flex-col items-start text-left"
            >
              <div className="h-12 w-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-6 text-blue-400 group-hover:scale-110 transition-transform group-hover:shadow-[0_0_20px_rgba(59,130,246,0.2)]">
                <f.icon className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-black mb-3 text-slate-100 tracking-tight">{f.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed font-medium">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it Works - The Institutional Protocol */}
      <section id="how-it-works" className="relative z-10 px-6 md:px-12 py-32 w-full max-w-[1400px] mx-auto border-t border-slate-800/50 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/5 blur-[120px] rounded-full pointer-events-none" />
        
        <div className="flex flex-col items-start mb-20 relative z-10">
          <Badge className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-4 py-1.5 rounded-full text-xs font-black mb-6 uppercase tracking-widest">
            Institutional Protocol
          </Badge>
          <h2 className="text-4xl md:text-6xl font-black tracking-tighter mb-8 text-slate-100 max-w-3xl leading-[0.95]">
            The Lifecycle of <br /><span className="text-blue-500">Campus Resolution.</span>
          </h2>
          <p className="text-slate-400 font-bold text-xl max-w-2xl leading-relaxed">
            From fragmented reports to streamlined execution. Trace every event from detection to verified resolution.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative z-10">
          {[
            { step: "01", title: "Incident Detection", icon: FileText, desc: "Students identify faults and upload visual evidence. AI auto-validates image relevance and predicts severity instantly.", c: "border-blue-500/30 bg-blue-500/5" },
            { step: "02", title: "Community Proof", icon: Users, desc: "Peer-to-peer verification through upvotes and 'Backing'. High-support issues trigger auto-escalation to priority queues.", c: "border-emerald-500/30 bg-emerald-500/5" },
            { step: "03", title: "Strategic Dispatch", icon: Send, desc: "Governance nodes (Warden/Faculty) review and dispatch to specialized staff based on building location and issue type.", c: "border-amber-500/30 bg-amber-500/5" },
            { step: "04", title: "Verified Closure", icon: ShieldCheck, desc: "Staff resolve tasks and MUST upload photographic proof. Trust points are issued to the reporter, closing the governance loop.", c: "border-purple-500/30 bg-purple-500/5" },
          ].map((s, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15 }}
              className={cn("relative p-8 rounded-[40px] border flex flex-col gap-6 group transition-all hover:-translate-y-2 h-full", s.c)}
            >
              <div className="absolute top-6 right-8 text-4xl font-black opacity-10 group-hover:opacity-20 transition-opacity tracking-tighter italic select-none">
                {s.step}
              </div>
              <div className="h-14 w-14 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-100 shadow-xl">
                 <s.icon className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-2xl font-black mb-4 tracking-tight">{s.title}</h3>
                <p className="text-slate-400 text-sm font-bold leading-relaxed">{s.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Role-Based Governance */}
      <section id="roles" className="relative z-10 px-6 md:px-12 py-24 w-full max-w-[1400px] mx-auto border-t border-slate-800/50">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
           <div>
              <Badge className="bg-[#151E32] hover:bg-[#151E32] text-slate-300 border border-slate-700 px-4 py-1.5 rounded-full text-xs font-semibold mb-6">
                Role-Based Governance
              </Badge>
              <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6 text-slate-100">
                7 Roles. <span className="text-blue-500">One Platform.</span>
              </h2>
              <p className="text-slate-400 font-medium text-lg mb-10 leading-relaxed max-w-xl">
                Every role has its own dashboard, permissions, and workflow. From students reporting issues to developers managing campus infrastructure — CampusVoice handles it all with strict access control and campus isolation.
              </p>

              <div className="flex flex-col gap-5">
                {ROLES_LIST.map((r, i) => (
                  <motion.div 
                    initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                    key={i} className="flex gap-4 items-start"
                  >
                    <div className="mt-0.5 mt-1 min-w-[20px]"><CheckCircle2 className="h-5 w-5 text-emerald-500" /></div>
                    <div className="text-slate-300 text-sm md:text-base font-medium">
                      <span className="font-bold text-slate-100">{r.name}</span> — <span className="text-slate-400">{r.desc}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
           </div>

           <div className="flex flex-col gap-6">
              {/* Fake Cards representing Right Side of Roles section */}
              <motion.div 
                 initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
                 className="bg-[#0B1120] border border-slate-800 rounded-2xl p-6 shadow-xl"
              >
                 <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-2 text-slate-300 font-bold"><Database className="h-4 w-4" /> Multi-Campus Platform</div>
                    <div className="text-xs font-bold text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full">3 Active</div>
                 </div>
                 <div className="flex flex-col gap-3">
                    {[
                      { n: "IIT Delhi Campus", sub: "IIT-D", stat: 24, c: "text-red-400" },
                      { n: "BITS Pilani Campus", sub: "BITS-P", stat: 11, c: "text-yellow-400" },
                      { n: "NIT Trichy Campus", sub: "NIT-T", stat: 8, c: "text-blue-400" }
                    ].map((c, i) => (
                      <div key={i} className="flex justify-between items-center p-3 rounded-lg bg-[#151E32]">
                         <div className="flex items-center gap-3">
                            <div className="h-8 w-8 bg-blue-500/10 rounded flex items-center justify-center border border-blue-500/20"><Database className="h-4 w-4 text-blue-400" /></div>
                            <div>
                               <div className="text-sm font-bold text-slate-200">{c.n}</div>
                               <div className="text-xs text-slate-500">{c.sub}</div>
                            </div>
                         </div>
                         <div className="text-right">
                            <div className={`text-lg font-bold ${c.c}`}>{c.stat}</div>
                            <div className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">open issues</div>
                         </div>
                      </div>
                    ))}
                 </div>
              </motion.div>

              <motion.div 
                 initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.2 }}
                 className="bg-[#0B1120] border border-slate-800 rounded-2xl p-6 shadow-xl"
              >
                 <div className="flex items-center gap-2 text-slate-300 font-bold mb-6"><Activity className="h-4 w-4 text-emerald-500" /> Resolution Trend</div>
                 <div className="h-32 w-full flex items-end justify-between gap-2 border-b border-slate-800 pb-2 relative">
                    <span className="absolute -bottom-6 left-0 text-xs text-slate-500 font-semibold">Jan</span>
                    <span className="absolute -bottom-6 right-0 text-xs text-slate-500 font-semibold">Dec</span>
                    
                    {[35, 20, 22, 45, 60, 50, 75, 40, 55, 50, 65, 55].map((h, i) => (
                       <motion.div 
                         initial={{ height: 0 }} whileInView={{ height: `${h}%` }} viewport={{ once: true }} transition={{ duration: 1, delay: i * 0.05 }}
                         key={i} className="w-full bg-gradient-to-t from-blue-600/50 to-blue-400 rounded-t-sm opacity-90"
                       />
                    ))}
                 </div>
              </motion.div>
           </div>
        </div>
      </section>

      {/* Explore Every Role */}
      <section className="relative z-10 px-6 py-24 w-full max-w-[1400px] mx-auto text-center border-t border-slate-800/50 flex flex-col items-center">
        <Badge className="bg-[#151E32] hover:bg-[#151E32] text-slate-300 border border-slate-700 px-4 py-1.5 rounded-full text-xs font-semibold mb-6">
          Try It Now
        </Badge>
        <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4 text-slate-100">
          Explore Every <span className="text-blue-500">Role & Dashboard</span>
        </h2>
        <p className="text-slate-400 font-medium text-lg max-w-2xl mx-auto mb-2">
          Use our demo accounts to explore the platform from every perspective.
        </p>
        <p className="text-slate-500 font-medium text-sm mb-12">
          Password for all accounts: <span className="bg-slate-800 text-slate-300 px-2 py-1 rounded font-mono text-xs ml-1">demo123</span>
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full max-w-5xl mb-12 text-left">
          {DEMO_ROLES.map((r, i) => (
            <Link href="/login" key={i} className="group p-5 rounded-2xl bg-[#0B1120] border border-slate-800 hover:border-blue-500/50 transition-colors flex flex-col focus:outline-none focus:ring-2 focus:ring-blue-500/50">
              <div className={`h-10 w-10 rounded text-white flex items-center justify-center mb-4 ${r.bg}`}>
                <User className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold mb-1 text-slate-200">{r.role}</h3>
              <p className="text-slate-500 text-xs mb-4 truncate">{r.email}</p>
              <div className={`mt-auto text-xs font-bold ${r.color} flex items-center gap-1 group-hover:gap-2 transition-all`}>
                Login as {r.role} <ChevronRight className="h-3 w-3" />
              </div>
            </Link>
          ))}
        </div>

        <Link href="/login">
           <Button className="h-14 px-8 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-lg gap-2 shadow-xl shadow-blue-500/20 transition-all border-0">
             <Database className="h-5 w-5" /> Launch CampusVoice Platform <ChevronRight className="h-5 w-5" />
           </Button>
        </Link>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-800/50 py-8 px-6 md:px-12 flex flex-col md:flex-row items-center justify-between gap-6 bg-[#050A14] mt-10">
        <div className="flex items-center gap-3 text-slate-300 font-bold text-lg">
          <div className="h-7 w-7 rounded bg-blue-600 flex items-center justify-center">
            <Database className="h-4 w-4 text-white" />
          </div>
          CampusVoice
        </div>
        
        <p className="text-xs text-slate-500 font-medium text-center md:text-left max-w-lg">
          AI-Powered Smart Campus Governance & Issue Intelligence Platform. Multi-campus SaaS-ready architecture.
        </p>
        
        <div className="text-xs font-medium text-slate-500 flex items-center gap-4">
           <span>Powered by Firebase <span className="mx-2">•</span> React + Vite</span>
        </div>
      </footer>
    </div>
  );
}
