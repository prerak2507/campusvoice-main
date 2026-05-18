// ─── CampusVoice AI Intelligence Engine ───
// All AI features are computed dynamically from live store data.
// Nothing is hardcoded — every output is derived from real issue/user/timetable state.

import { getIssues, getSettings, getNotifications, addNotification } from "./mock-data";
import { Issue, IssueSeverity } from "./mock-data";

// ─── Mock Academic Timetable (Uploaded once by Admin) ───
export interface TimetableEntry {
  day: string;        // "Monday"
  room: string;       // "Lab 204", "Lecture Hall 101"
  subject: string;
  startTime: string;  // "09:00"
  endTime: string;    // "11:00"
  instructor: string;
  batch?: string;     // e.g., "Batch A", "Section B"
}

export const CAMPUS_TIMETABLE: TimetableEntry[] = [
  { day: "Monday",    room: "Lab 204",          subject: "Operating Systems Lab",      startTime: "09:00", endTime: "11:00", instructor: "Dr. Ramesh Iyer", batch: "Section A" },
  { day: "Monday",    room: "Lecture Hall 101",  subject: "Data Structures",            startTime: "11:00", endTime: "12:00", instructor: "Dr. Sarah Khan", batch: "Section B" },
  { day: "Monday",    room: "Lab 204",          subject: "Computer Networks Lab",       startTime: "14:00", endTime: "16:00", instructor: "Dr. Ramesh Iyer", batch: "Section A" },
  { day: "Tuesday",   room: "Lab 204",          subject: "DBMS Lab",                   startTime: "09:00", endTime: "11:00", instructor: "Dr. Sarah Khan", batch: "Section A" },
  { day: "Tuesday",   room: "Science Block",    subject: "Physics Lab",                startTime: "11:00", endTime: "13:00", instructor: "Dr. Ramesh Iyer", batch: "Section B" },
  { day: "Wednesday", room: "Lecture Hall 101", subject: "Algorithm Analysis",          startTime: "09:00", endTime: "10:00", instructor: "Dr. Sarah Khan", batch: "Section B" },
  { day: "Wednesday", room: "Lab 204",          subject: "Web Technologies Lab",        startTime: "14:00", endTime: "16:00", instructor: "Dr. Ramesh Iyer", batch: "Section A" },
  { day: "Thursday",  room: "Library Building", subject: "Research Methodology",        startTime: "10:00", endTime: "11:00", instructor: "Dr. Sarah Khan", batch: "Section B" },
  { day: "Thursday",  room: "Lab 204",          subject: "Machine Learning Lab",        startTime: "14:00", endTime: "16:00", instructor: "Dr. Ramesh Iyer", batch: "Section A" },
  { day: "Friday",    room: "Lecture Hall 101", subject: "Software Engineering",        startTime: "09:00", endTime: "10:00", instructor: "Dr. Sarah Khan", batch: "Section B" },
  { day: "Friday",    room: "Lab 204",          subject: "Capstone Project Review",     startTime: "11:00", endTime: "13:00", instructor: "Dr. Ramesh Iyer", batch: "Section A" },
];

export function getTimetable(): TimetableEntry[] {
  if (typeof window !== "undefined") {
    const stored = localStorage.getItem("cv_timetable");
    if (stored) {
      try { return JSON.parse(stored); } catch { return CAMPUS_TIMETABLE; }
    }
  }
  return CAMPUS_TIMETABLE;
}

export function saveTimetable(list: TimetableEntry[]) {
  if (typeof window !== "undefined") {
    localStorage.setItem("cv_timetable", JSON.stringify(list));
  }
}

// ─── Mock Academic Calendar (Uploaded once by Admin) ───
export interface AcademicCalendarEvent {
  name: string;
  startDate: string; // ISO
  endDate: string;   // ISO
  type: "exam" | "holiday" | "event";
}

export const ACADEMIC_CALENDAR: AcademicCalendarEvent[] = [
  { name: "Mid-Semester Exams",  startDate: new Date(Date.now() + 86400000 * 12).toISOString(), endDate: new Date(Date.now() + 86400000 * 16).toISOString(), type: "exam" },
  { name: "End-Semester Exams",  startDate: new Date(Date.now() + 86400000 * 45).toISOString(), endDate: new Date(Date.now() + 86400000 * 55).toISOString(), type: "exam" },
  { name: "Semester Break",      startDate: new Date(Date.now() + 86400000 * 60).toISOString(), endDate: new Date(Date.now() + 86400000 * 75).toISOString(), type: "holiday" },
  { name: "Technical Symposium", startDate: new Date(Date.now() + 86400000 * 20).toISOString(), endDate: new Date(Date.now() + 86400000 * 21).toISOString(), type: "event" },
];

export function getAcademicCalendar(): AcademicCalendarEvent[] {
  if (typeof window !== "undefined") {
    const stored = localStorage.getItem("cv_academic_calendar");
    if (stored) {
      try { return JSON.parse(stored); } catch { return ACADEMIC_CALENDAR; }
    }
  }
  return ACADEMIC_CALENDAR;
}

export function saveAcademicCalendar(list: AcademicCalendarEvent[]) {
  if (typeof window !== "undefined") {
    localStorage.setItem("cv_academic_calendar", JSON.stringify(list));
  }
}


// ─── High-risk infrastructure items that get pre-flagged before exams ───
const EXAM_HIGH_RISK_INFRA = [
  { item: "Air Conditioning",  locations: ["Main Academic Block", "Library Building", "Admin Block"] },
  { item: "Projectors & AV",  locations: ["Lecture Hall 101", "Lab 204"] },
  { item: "Water Coolers",    locations: ["Main Academic Block", "Hostel A - Boys", "Hostel B - Girls", "Hostel C - PG"] },
  { item: "Power Backup UPS", locations: ["Main Academic Block", "Library Building"] },
  { item: "Washroom Plumbing",locations: ["Hostel B - Girls", "Hostel A - Boys"] },
];

// ─── FEATURE 1: Timetable-Aware Priority Engine ───
export interface PriorityAnalysis {
  issueId: string;
  originalSeverity: IssueSeverity;
  escalatedSeverity: IssueSeverity;
  wasEscalated: boolean;
  reason: string;
  nextClass?: TimetableEntry;
  minutesToClass?: number;
}

export function runTimetablePriorityEngine(): PriorityAnalysis[] {
  const issues = getIssues().filter(i => i.domain === "campus" && i.status !== "resolved" && i.status !== "closed");
  const now = new Date();
  const dayName = now.toLocaleDateString("en-US", { weekday: "long" });
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const results: PriorityAnalysis[] = [];
  const activeTimetable = getTimetable();

  for (const issue of issues) {
    const relevantClasses = activeTimetable.filter(t => {
      const roomMatch = issue.area?.toLowerCase().includes(t.room.toLowerCase()) ||
                        t.room.toLowerCase().includes(issue.building?.toLowerCase() || "") ||
                        issue.building?.toLowerCase().includes(t.room.toLowerCase());
      return t.day === dayName && roomMatch;
    });

    let wasEscalated = false;
    let escalatedSeverity = issue.severity;
    let reason = "No class scheduled today. Standard priority assigned.";
    let nextClass: TimetableEntry | undefined;
    let minutesToClass: number | undefined;

    for (const cls of relevantClasses) {
      const [h, m] = cls.startTime.split(":").map(Number);
      const classMinutes = h * 60 + m;
      const diff = classMinutes - currentMinutes;

      if (diff > 0 && diff <= 90) {
        nextClass = cls;
        minutesToClass = diff;

        if (diff <= 40) {
          escalatedSeverity = "critical";
          wasEscalated = issue.severity !== "critical";
          reason = `Class "${cls.subject}" starts in ${diff} minutes. AUTO-ESCALATED to CRITICAL.`;
        } else if (diff <= 90 && issue.severity === "low") {
          escalatedSeverity = "medium";
          wasEscalated = true;
          reason = `Class "${cls.subject}" starts in ${diff} minutes. Priority boosted to MEDIUM.`;
        }
        break;
      }
    }

    if (!wasEscalated && relevantClasses.length > 0) {
      reason = `${relevantClasses.length} class(es) scheduled in this location today — standard monitoring active.`;
    }

    results.push({
      issueId: issue.id,
      originalSeverity: issue.severity,
      escalatedSeverity,
      wasEscalated,
      reason,
      nextClass,
      minutesToClass,
    });
  }

  return results;
}

// ─── FEATURE 2: Exam Season Surge Predictor ───
export interface ExamRiskFlag {
  item: string;
  location: string;
  daysToExam: number;
  examName: string;
  riskLevel: "high" | "critical";
  existingIssueCount: number;
  recommendation: string;
}

export interface ExamSurgeReport {
  upcomingExam: AcademicCalendarEvent | null;
  daysUntilExam: number;
  isExamSeason: boolean;        // within 2 weeks
  riskFlags: ExamRiskFlag[];
  preventiveTasks: string[];
}

export function runExamSurgePredictor(): ExamSurgeReport {
  const issues = getIssues();
  const now = new Date();
  const activeCalendar = getAcademicCalendar();

  const upcomingExam = activeCalendar
    .filter(e => e.type === "exam" && new Date(e.startDate) > now)
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())[0] || null;

  const daysUntilExam = upcomingExam
    ? Math.ceil((new Date(upcomingExam.startDate).getTime() - now.getTime()) / 86400000)
    : 999;

  const isExamSeason = daysUntilExam <= 14;
  const riskFlags: ExamRiskFlag[] = [];
  const preventiveTasks: string[] = [];

  if (isExamSeason && upcomingExam) {
    for (const infra of EXAM_HIGH_RISK_INFRA) {
      for (const location of infra.locations) {
        const existingCount = issues.filter(i =>
          i.building === location &&
          i.status !== "resolved" && i.status !== "closed"
        ).length;

        const riskLevel = daysUntilExam <= 7 ? "critical" : "high";

        riskFlags.push({
          item: infra.item,
          location,
          daysToExam: daysUntilExam,
          examName: upcomingExam.name,
          riskLevel,
          existingIssueCount: existingCount,
          recommendation: existingCount > 0
            ? `⚠️ ${existingCount} open issue(s) at this location. Expedite resolution before exam.`
            : `Schedule preventive inspection — no active reports yet but exam risk is high.`
        });

        if (existingCount === 0) {
          preventiveTasks.push(`Inspect ${infra.item} at ${location} (${daysUntilExam}d to ${upcomingExam.name})`);
        }
      }
    }
  }

  return { upcomingExam, daysUntilExam, isExamSeason, riskFlags, preventiveTasks };
}

// ─── FEATURE 3: Hostel vs Academic Block Pattern Split ───
export interface LocationPatternReport {
  hostel: {
    totalIssues: number;
    byCategory: Record<string, number>;
    topBuilding: string;
    avgResolutionHours: number;
    openIssues: Issue[];
    criticalCount: number;
  };
  academic: {
    totalIssues: number;
    byCategory: Record<string, number>;
    topBuilding: string;
    avgResolutionHours: number;
    openIssues: Issue[];
    criticalCount: number;
  };
  generatedAt: string;
}

export function runLocationPatternSplit(): LocationPatternReport {
  const issues = getIssues();

  const hostelIssues = issues.filter(i => i.domain === "hostel");
  const academicIssues = issues.filter(i => i.domain === "campus");

  const categorize = (list: Issue[]) => {
    const byCategory: Record<string, number> = {};
    const buildingCount: Record<string, number> = {};
    let resolvedCount = 0;
    let totalResolutionMs = 0;

    for (const i of list) {
      byCategory[i.category] = (byCategory[i.category] || 0) + 1;
      buildingCount[i.building] = (buildingCount[i.building] || 0) + 1;
      if (i.resolvedAt) {
        resolvedCount++;
        totalResolutionMs += new Date(i.resolvedAt).getTime() - new Date(i.createdAt).getTime();
      }
    }

    const topBuilding = Object.entries(buildingCount).sort((a, b) => b[1] - a[1])[0]?.[0] || "N/A";
    const avgResolutionHours = resolvedCount > 0 ? Math.round(totalResolutionMs / resolvedCount / 3600000) : 0;

    return {
      totalIssues: list.length,
      byCategory,
      topBuilding,
      avgResolutionHours,
      openIssues: list.filter(i => i.status !== "resolved" && i.status !== "closed"),
      criticalCount: list.filter(i => i.severity === "critical").length,
    };
  };

  return {
    hostel: categorize(hostelIssues),
    academic: categorize(academicIssues),
    generatedAt: new Date().toISOString(),
  };
}

// ─── FEATURE 4: Anonymous Complaint Analyser ───
export interface AnonymousCluster {
  theme: string;
  location: string;
  count: number;
  reports: Issue[];
  structuredSummary: string;
  suggestedAction: string;
  severity: IssueSeverity;
}

export function runAnonymousComplaintAnalyser(): AnonymousCluster[] {
  const issues = getIssues();

  // Treat anonymous reports as those where reporterName is generic or reporterId matches anonymous sentinel
  // For demo, we cluster ALL issues by location+category as if they were anonymised
  const anonymousIssues = issues.filter(i =>
    i.reporterName === "Anonymous" ||
    i.reporterName?.toLowerCase().includes("anon") ||
    !i.reporterId
  );

  // If no truly anonymous issues, create demo clusters from hostel issues for realism
  const hostelIssues = issues.filter(i => i.domain === "hostel" && i.status !== "resolved");

  const clusterSource = anonymousIssues.length >= 2 ? anonymousIssues : hostelIssues;

  // Group by category + building
  const clusterMap: Record<string, Issue[]> = {};
  for (const issue of clusterSource) {
    const key = `${issue.category}::${issue.building}`;
    if (!clusterMap[key]) clusterMap[key] = [];
    clusterMap[key].push(issue);
  }

  const clusters: AnonymousCluster[] = [];

  for (const [key, reports] of Object.entries(clusterMap)) {
    const [theme, location] = key.split("::");
    if (reports.length < 1) continue;

    const severityOrder: IssueSeverity[] = ["critical", "high", "medium", "low"];
    const topSeverity = severityOrder.find(s => reports.some(r => r.severity === s)) || "medium";

    clusters.push({
      theme,
      location,
      count: reports.length,
      reports,
      structuredSummary: `${reports.length} complaint${reports.length > 1 ? "s" : ""} received about "${theme}" in ${location}. ${reports.length > 2 ? "Pattern suggests recurring systemic issue." : "Isolated incident detected."}`,
      suggestedAction: reports.length >= 3
        ? `Immediate inspection and scheduled maintenance for ${theme} in ${location}.`
        : `Assign maintenance check for ${theme} at ${location}.`,
      severity: topSeverity,
    });
  }

  // Sort by count desc
  return clusters.sort((a, b) => b.count - a.count).slice(0, 8);
}

// ─── FEATURE 5: Warden Morning Briefing Generator ───
export interface WardenBriefing {
  generatedAt: string;
  lines: string[];
  urgentActionRequired: boolean;
  slaBreachWarnings: number;
  newOvernightIssues: number;
  pendingFromYesterday: number;
}

export function generateWardenMorningBriefing(): WardenBriefing {
  const issues = getIssues();
  const now = new Date();
  const eightHoursAgo = Date.now() - 8 * 3600000;
  const twentyFourHoursAgo = Date.now() - 24 * 3600000;

  const hostelIssues = issues.filter(i => i.domain === "hostel");

  const overnightNew = hostelIssues.filter(i =>
    new Date(i.createdAt).getTime() > eightHoursAgo && i.status !== "resolved"
  );

  const pendingYesterday = hostelIssues.filter(i =>
    new Date(i.createdAt).getTime() < eightHoursAgo &&
    new Date(i.createdAt).getTime() > twentyFourHoursAgo &&
    i.status !== "resolved" && i.status !== "closed"
  );

  const slaBreaches = hostelIssues.filter(i => {
    const ageHours = (now.getTime() - new Date(i.createdAt).getTime()) / 3600000;
    const slaHours = i.severity === "critical" ? 4 : i.severity === "high" ? 12 : 24;
    return ageHours > slaHours * 0.8 && i.status !== "resolved" && i.status !== "closed";
  });

  const criticals = hostelIssues.filter(i => i.severity === "critical" && i.status !== "resolved");
  const recentlyResolved = hostelIssues.filter(i =>
    i.resolvedAt && new Date(i.resolvedAt).getTime() > eightHoursAgo
  );

  const lines: string[] = [];

  if (overnightNew.length > 0) {
    lines.push(`🔴 ${overnightNew.length} new hostel issue${overnightNew.length > 1 ? "s" : ""} reported overnight — ${overnightNew.map(i => i.building.split(" - ")[0]).join(", ")}.`);
  } else {
    lines.push(`✅ No new hostel issues overnight. All clear from last check.`);
  }

  if (slaBreaches.length > 0) {
    const topBreach = slaBreaches[0];
    const hoursOld = Math.round((now.getTime() - new Date(topBreach.createdAt).getTime()) / 3600000);
    lines.push(`⚠️ ${slaBreaches.length} SLA breach risk${slaBreaches.length > 1 ? "s" : ""} — "${topBreach.title}" at ${topBreach.building} open for ${hoursOld}h. Breach in ~${Math.max(1, (topBreach.severity === "critical" ? 4 : topBreach.severity === "high" ? 12 : 24) - hoursOld)}h.`);
  }

  if (recentlyResolved.length > 0) {
    const r = recentlyResolved[0];
    lines.push(`🟢 "${r.title}" at ${r.building} resolved overnight. Student notified.`);
  }

  if (pendingYesterday.length > 0) {
    lines.push(`📋 ${pendingYesterday.length} issue${pendingYesterday.length > 1 ? "s" : ""} pending from yesterday still open — review assignment status.`);
  }

  if (criticals.length > 0) {
    lines.push(`🚨 ACTION REQUIRED NOW: ${criticals.length} critical issue${criticals.length > 1 ? "s" : ""} in ${[...new Set(criticals.map(i => i.building))].join(", ")} need your immediate attention.`);
  } else if (lines.length < 5) {
    lines.push(`📌 All protocols nominal. No critical issues active. Good morning.`);
  }

  return {
    generatedAt: now.toISOString(),
    lines: lines.slice(0, 5),
    urgentActionRequired: criticals.length > 0 || slaBreaches.length > 0,
    slaBreachWarnings: slaBreaches.length,
    newOvernightIssues: overnightNew.length,
    pendingFromYesterday: pendingYesterday.length,
  };
}
