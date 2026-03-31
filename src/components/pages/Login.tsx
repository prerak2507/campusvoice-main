"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { ROLE_DASHBOARD_PATHS } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Database, Building2, Bot, BarChart3, Lock, Eye, EyeOff, LogIn, ChevronRight, Users, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import { cn } from "@/lib/utils";

const DEMO_ACCOUNTS = [
  { id: "student", initials: "S", name: "Student", desc: "Campus reporter & community validator", color: "bg-blue-500" },
  { id: "hosteller", initials: "H", name: "Hosteller", desc: "Campus + hostel reporting access", color: "bg-emerald-500" },
  { id: "faculty", initials: "A", name: "Academic Supervisor", desc: "Academic oversight & governance", color: "bg-orange-500" },
  { id: "staff", initials: "S", name: "Staff", desc: "Issue resolution & maintenance", color: "bg-slate-500" },
  { id: "warden", initials: "W", name: "Warden", desc: "Hostel supervision & oversight", color: "bg-orange-600" },
  { id: "admin", initials: "A", name: "Admin", desc: "Full campus operational control", color: "bg-red-500" },
  { id: "developer", initials: "D", name: "Developer", desc: "System setup & platform configuration", color: "bg-purple-500" },
];

const FEATURES = [
  { icon: Building2, title: "Multi-campus Architecture", desc: "One platform, many institutions", iconColor: "text-slate-300" },
  { icon: Bot, title: "AI-Assisted Validation", desc: "Smart issue classification & routing", iconColor: "text-pink-400" },
  { icon: BarChart3, title: "Real-time Analytics", desc: "Live campus intelligence dashboards", iconColor: "text-emerald-400" },
  { icon: Lock, title: "Role-Based Governance", desc: "7 distinct operational roles", iconColor: "text-amber-400" },
];

export default function LoginPage() {
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await login(userId.toLowerCase().trim(), password);
      const role = userId.toLowerCase().trim();
      const path = ROLE_DASHBOARD_PATHS[role as keyof typeof ROLE_DASHBOARD_PATHS];
      if (path) router.push(path);
    } catch {
      toast.error("Authentication Failed", { description: "Invalid User ID or password." });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = async (roleId: string) => {
    setUserId(roleId);
    setPassword("demo123");
    setIsLoading(true);
    try {
      await login(roleId, "demo123");
      const path = ROLE_DASHBOARD_PATHS[roleId as keyof typeof ROLE_DASHBOARD_PATHS];
      if (path) router.push(path);
    } catch {
      toast.error("Demo Login Failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#050A14] overflow-hidden font-sans">
      
      {/* ─── Left Branding Panel (Hidden on Mobile) ─── */}
      <div className="hidden lg:flex flex-col w-[45%] bg-gradient-to-br from-[#121E36] to-[#0A142A] border-r border-slate-800/50 p-12 lg:p-16 relative">
        <Link href="/" className="flex items-center gap-3 text-slate-100 font-bold text-xl mb-32 z-10 w-fit cursor-pointer">
          <div className="h-8 w-8 rounded bg-blue-600 flex items-center justify-center">
            <Database className="h-4 w-4 text-white" />
          </div>
          CampusVoice
        </Link>
        
        <div className="relative z-10 flex flex-col justify-center flex-1 w-full max-w-lg">
           <h1 className="text-4xl lg:text-5xl font-bold text-white mb-2 tracking-tight">
             Smart Campus
           </h1>
           <h1 className="text-4xl lg:text-5xl font-bold text-blue-400 mb-6 tracking-tight">
             Governance Platform
           </h1>
           
           <p className="text-slate-400 font-medium text-lg leading-relaxed mb-16">
             AI-powered issue intelligence for modern campuses. One platform, total operational control.
           </p>

           <div className="flex flex-col gap-8">
             {FEATURES.map((f, i) => (
               <div key={i} className="flex gap-4 items-start">
                 <div className="mt-1 h-9 w-9 rounded-md bg-[#16243F] border border-slate-700/50 flex items-center justify-center shrink-0 shadow-sm">
                   <f.icon className={cn("h-4 w-4", f.iconColor)} />
                 </div>
                 <div>
                   <h3 className="text-slate-200 font-semibold mb-1">{f.title}</h3>
                   <p className="text-slate-400 text-sm">{f.desc}</p>
                 </div>
               </div>
             ))}
           </div>
        </div>

        {/* Ambient Gradient */}
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-600/5 rounded-full blur-[100px] pointer-events-none" />
      </div>

      {/* ─── Right Form Panel ─── */}
      <div className="flex flex-col flex-1 items-center justify-center p-6 md:p-12 relative overflow-y-auto">
        
        {/* Mobile Logo */}
        <Link href="/" className="lg:hidden flex items-center gap-3 text-slate-100 font-bold text-xl mb-12 absolute top-8 left-8">
          <div className="h-8 w-8 rounded bg-blue-600 flex items-center justify-center">
            <Database className="h-4 w-4 text-white" />
          </div>
          CampusVoice
        </Link>

        <div className="w-full max-w-[420px] flex flex-col pt-12 lg:pt-0">
          <Link 
            href="/" 
            className="flex items-center gap-2 text-slate-500 hover:text-slate-300 transition-colors text-xs font-black uppercase tracking-widest mb-8 w-fit group"
          >
            <ArrowLeft className="h-3 w-3 group-hover:-translate-x-1 transition-transform" /> Back to Home
          </Link>
          <div className="mb-10 text-left">
            <h2 className="text-3xl font-bold text-white mb-2 font-black tracking-tight uppercase">Sign in</h2>
            <p className="text-sm font-medium text-slate-500">Enter your credentials to access the platform</p>
          </div>

          <form onSubmit={handleLogin} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-slate-200">Email address</label>
              <Input
                type="text"
                placeholder="you@campus.edu"
                className="h-11 bg-[#0B1120] border-slate-800 text-slate-200 placeholder:text-slate-600 focus-visible:ring-1 focus-visible:ring-blue-500 rounded-lg transition-all"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                required
              />
            </div>
            
            <div className="flex flex-col gap-2 relative">
              <label className="text-sm font-medium text-slate-200">Password</label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="h-11 bg-[#0B1120] border-slate-800 text-slate-200 placeholder:text-slate-600 focus-visible:ring-1 focus-visible:ring-blue-500 rounded-lg pr-10 transition-all font-mono"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <div className="flex justify-end mt-1">
                <Link href="#" className="text-xs font-medium text-blue-500 hover:text-blue-400 transition-colors">
                  Forgot password?
                </Link>
              </div>
            </div>

            <Button 
               type="submit" 
               disabled={isLoading}
               className="h-11 w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all border-0 mt-2 gap-2"
            >
              <LogIn className="h-4 w-4" /> Sign In
            </Button>
          </form>

          <div className="flex items-center gap-4 my-8 relative">
             <div className="absolute inset-x-0 h-px bg-slate-800/80" />
             <div className="relative z-10 mx-auto bg-[#050A14] px-4 text-xs font-semibold text-slate-500 flex items-center gap-2">
               <Users className="h-3 w-3" /> Demo Accounts
             </div>
          </div>

          <div className="flex flex-col gap-3">
             {DEMO_ACCOUNTS.map((acc, i) => (
                <button
                  key={i}
                  onClick={() => handleDemoLogin(acc.id)}
                  disabled={isLoading}
                  className="flex items-center justify-between p-3.5 rounded-lg bg-[#0B1120] border border-slate-800/80 hover:border-slate-700 hover:bg-[#0D1525] transition-all group text-left w-full h-16 disabled:opacity-50 disabled:pointer-events-none"
                >
                  <div className="flex items-center gap-4">
                     <div className={cn("h-9 w-9 rounded flex items-center justify-center text-white font-bold shrink-0", acc.color)}>
                        {acc.initials}
                     </div>
                     <div className="flex flex-col">
                        <span className="text-sm font-bold text-slate-200">{acc.name}</span>
                        <span className="text-xs font-medium text-slate-500">{acc.desc}</span>
                     </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-600 group-hover:text-slate-400 transition-colors" />
                </button>
             ))}
          </div>
        </div>
      </div>
    </div>
  );
}
