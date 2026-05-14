"use client";

import { useAuth } from "@/contexts/AuthContext";
import { DashboardLayout } from "@/components/layouts/DashboardLayout";
import { useParams } from "next/navigation";
import { getIssues } from "@/lib/mock-data";
import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Clock, TrendingUp, MapPin, FileText, Users, DollarSign, ShieldAlert, Eye, ChevronRight, Timer } from "lucide-react";

// ── SLA Penalty Calculator ──
function calcPenalty(issue: any) {
  if (!issue.slaDeadline) return { days: 0, amount: 0, breached: false };
  const now = Date.now();
  const deadline = new Date(issue.slaDeadline).getTime();
  const overdueDays = Math.max(0, Math.floor((now - deadline) / 86400000));
  const ratePerDay = issue.severity === "critical" ? 2500 : issue.severity === "high" ? 1500 : 500;
  return { days: overdueDays, amount: overdueDays * ratePerDay, breached: overdueDays > 0 };
}

// ── Sub-pages ──
function MayorHome() {
  const issues = getIssues({ domain: "city" });
  const breached = issues.filter(i => calcPenalty(i).breached);
  const pending = issues.filter(i => i.status === "verification_pending");
  const resolved = issues.filter(i => i.status === "resolved");
  const totalPenalty = breached.reduce((s, i) => s + calcPenalty(i).amount, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Civic Command Center</h1>
        <p className="text-slate-400 text-sm mt-1">Real-time city infrastructure intelligence</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Reports", value: issues.length, icon: FileText, color: "text-blue-400", bg: "bg-blue-500/10" },
          { label: "SLA Breached", value: breached.length, icon: AlertTriangle, color: "text-red-400", bg: "bg-red-500/10" },
          { label: "Pending Verification", value: pending.length, icon: Eye, color: "text-amber-400", bg: "bg-amber-500/10" },
          { label: "Total Penalties", value: `₹${totalPenalty.toLocaleString()}`, icon: DollarSign, color: "text-red-400", bg: "bg-red-500/10" },
        ].map((s, i) => (
          <div key={i} className="p-5 rounded-2xl bg-[#0B1120] border border-slate-800">
            <div className="flex items-center gap-3 mb-3">
              <div className={`h-10 w-10 rounded-xl ${s.bg} flex items-center justify-center`}><s.icon className={`h-5 w-5 ${s.color}`} /></div>
              <span className="text-slate-400 text-sm font-medium">{s.label}</span>
            </div>
            <p className="text-2xl font-bold text-white">{s.value}</p>
          </div>
        ))}
      </div>
      <VendorSLAPanel />
      <VerificationQueue domain="city" />
    </div>
  );
}

function VendorSLAPanel() {
  const issues = getIssues({ domain: "city" });
  const vendorMap = new Map<string, { name: string; total: number; breached: number; penalty: number; active: number }>();

  issues.forEach(i => {
    const vn = i.vendorName || "Unassigned";
    const vid = i.vendorId || "none";
    if (!vendorMap.has(vid)) vendorMap.set(vid, { name: vn, total: 0, breached: 0, penalty: 0, active: 0 });
    const v = vendorMap.get(vid)!;
    v.total++;
    if (i.status !== "resolved" && i.status !== "closed") v.active++;
    const p = calcPenalty(i);
    if (p.breached) { v.breached++; v.penalty += p.amount; }
  });

  return (
    <div className="rounded-2xl bg-[#0B1120] border border-slate-800 overflow-hidden">
      <div className="p-5 border-b border-slate-800 flex items-center gap-3">
        <DollarSign className="h-5 w-5 text-red-400" />
        <h2 className="text-lg font-bold text-white">Vendor SLA Performance & Penalties</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-slate-800 text-slate-400">
            <th className="text-left p-4 font-semibold">Contractor</th>
            <th className="text-center p-4 font-semibold">Total Tickets</th>
            <th className="text-center p-4 font-semibold">Active</th>
            <th className="text-center p-4 font-semibold">SLA Breached</th>
            <th className="text-right p-4 font-semibold">Penalty Deduction</th>
          </tr></thead>
          <tbody>
            {Array.from(vendorMap.values()).map((v, i) => (
              <tr key={i} className="border-b border-slate-800/50 hover:bg-slate-800/20">
                <td className="p-4 text-white font-semibold">{v.name}</td>
                <td className="p-4 text-center text-slate-300">{v.total}</td>
                <td className="p-4 text-center text-amber-400 font-semibold">{v.active}</td>
                <td className="p-4 text-center">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${v.breached > 0 ? "bg-red-500/20 text-red-400" : "bg-emerald-500/20 text-emerald-400"}`}>
                    {v.breached > 0 ? `${v.breached} BREACHED` : "ON TRACK"}
                  </span>
                </td>
                <td className="p-4 text-right">
                  {v.penalty > 0 ? (
                    <span className="text-red-400 font-bold text-base">-₹{v.penalty.toLocaleString()}</span>
                  ) : (
                    <span className="text-emerald-400 font-semibold">₹0</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function VerificationQueue({ domain }: { domain: string }) {
  const issues = getIssues({ domain: domain as any }).filter(i => i.status === "verification_pending");
  if (issues.length === 0) return null;

  return (
    <div className="rounded-2xl bg-[#0B1120] border border-amber-500/30 overflow-hidden">
      <div className="p-5 border-b border-slate-800 flex items-center gap-3 bg-amber-500/5">
        <ShieldAlert className="h-5 w-5 text-amber-400" />
        <h2 className="text-lg font-bold text-white">Verification Queue — Anti-Fake Lock</h2>
        <span className="ml-auto text-xs font-bold text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full">{issues.length} PENDING</span>
      </div>
      <div className="divide-y divide-slate-800/50">
        {issues.map(issue => (
          <div key={issue.id} className="p-5 flex flex-col md:flex-row gap-4">
            <div className="flex gap-4 flex-1">
              <div className="flex flex-col gap-2">
                <div className="flex gap-3">
                  <div className="w-24 h-20 rounded-lg overflow-hidden bg-slate-800 shrink-0">
                    <img src={issue.imageUrl} alt="Before" className="w-full h-full object-cover" />
                  </div>
                  {issue.resolutionImageUrl && (
                    <div className="w-24 h-20 rounded-lg overflow-hidden bg-slate-800 shrink-0 ring-2 ring-amber-500/50">
                      <img src={issue.resolutionImageUrl} alt="After" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
                <div className="flex gap-2 text-xs">
                  <span className="text-slate-500">Before</span>
                  {issue.resolutionImageUrl && <span className="text-amber-400 ml-6">After (Claimed)</span>}
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-white font-semibold mb-1">{issue.title}</h3>
                <p className="text-slate-400 text-xs mb-3">{issue.building}</p>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5">
                    <div className={`h-2.5 w-2.5 rounded-full ${(issue.aiVerificationScore || 0) > 80 ? "bg-emerald-400" : "bg-amber-400"}`} />
                    <span className="text-xs font-semibold text-slate-300">AI Match: {issue.aiVerificationScore || 0}%</span>
                  </div>
                  <span className="text-xs text-slate-500">Vendor: {issue.vendorName || "N/A"}</span>
                </div>
              </div>
            </div>
            <div className="flex gap-2 items-start shrink-0">
              <button className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5" /> Approve
              </button>
              <button className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-colors flex items-center gap-1.5">
                <AlertTriangle className="h-3.5 w-3.5" /> Dispute
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CitizenHome() {
  const issues = getIssues({ domain: "city" });
  const myIssues = issues.filter(i => i.reporterId === "city-citizen-01");
  const pendingVerify = myIssues.filter(i => i.status === "verification_pending");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Citizen Dashboard</h1>
        <p className="text-slate-400 text-sm mt-1">Report civic issues & verify resolutions</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: "My Reports", value: myIssues.length, icon: FileText, color: "text-blue-400", bg: "bg-blue-500/10" },
          { label: "Community Issues", value: issues.length, icon: Users, color: "text-emerald-400", bg: "bg-emerald-500/10" },
          { label: "Awaiting My Verification", value: pendingVerify.length, icon: Eye, color: "text-amber-400", bg: "bg-amber-500/10" },
        ].map((s, i) => (
          <div key={i} className="p-5 rounded-2xl bg-[#0B1120] border border-slate-800">
            <div className="flex items-center gap-3 mb-3">
              <div className={`h-10 w-10 rounded-xl ${s.bg} flex items-center justify-center`}><s.icon className={`h-5 w-5 ${s.color}`} /></div>
              <span className="text-slate-400 text-sm font-medium">{s.label}</span>
            </div>
            <p className="text-2xl font-bold text-white">{s.value}</p>
          </div>
        ))}
      </div>
      {pendingVerify.length > 0 && <VerificationQueue domain="city" />}
      <div className="rounded-2xl bg-[#0B1120] border border-slate-800 p-5">
        <h2 className="text-lg font-bold text-white mb-4">Recent Civic Reports</h2>
        <div className="space-y-3">
          {issues.slice(0, 5).map(issue => (
            <div key={issue.id} className="flex items-center gap-4 p-3 rounded-xl bg-slate-800/30 hover:bg-slate-800/50 transition-colors">
              <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-800 shrink-0">
                <img src={issue.imageUrl} alt="" className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-white truncate">{issue.title}</h3>
                <p className="text-xs text-slate-400">{issue.building}</p>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-xs font-bold shrink-0 ${
                issue.status === "resolved" ? "bg-emerald-500/20 text-emerald-400" :
                issue.status === "verification_pending" ? "bg-amber-500/20 text-amber-400" :
                issue.severity === "critical" ? "bg-red-500/20 text-red-400" : "bg-blue-500/20 text-blue-400"
              }`}>{issue.status.replace(/_/g, " ").toUpperCase()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function GenericCityPage({ role }: { role: string }) {
  return (
    <div className="space-y-6">
      <div className="p-8 rounded-2xl bg-[#0B1120] border border-slate-800 text-center">
        <MapPin className="h-12 w-12 text-emerald-400 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-white mb-2">Smart City Module</h1>
        <p className="text-slate-400">Dashboard for role: <span className="text-emerald-400 font-semibold">{role}</span></p>
        <p className="text-slate-500 text-sm mt-2">Navigate using the sidebar to access domain-specific features.</p>
      </div>
    </div>
  );
}

export default function CityDashboard({ role }: { role: string }) {
  const subpage = useParams()?.subpage as string | undefined;

  const renderContent = () => {
    if (role === "mayor" && !subpage) return <MayorHome />;
    if (role === "mayor" && subpage === "vendor-sla") return <VendorSLAPanel />;
    if (role === "mayor" && subpage === "verification") return <VerificationQueue domain="city" />;
    if (role === "citizen" && !subpage) return <CitizenHome />;
    return <GenericCityPage role={role} />;
  };

  return <DashboardLayout>{renderContent()}</DashboardLayout>;
}
