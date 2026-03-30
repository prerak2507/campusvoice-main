// ─── CampusVoice Mock Data Store ───
import { UserRole } from "@/types/roles";
import { supabase } from "./supabase";

const IS_BROWSER = typeof window !== "undefined";
const STORAGE_KEY_PREFIX = "cv_data_";

// --- Global Event Listener System ---
type ChangeListener = () => void;
const listeners: Set<ChangeListener> = new Set();

export function subscribeToStore(cb: ChangeListener) {
  listeners.add(cb);
  return () => { listeners.delete(cb); };
}

function notifyListeners() {
  if (IS_BROWSER) {
    listeners.forEach(cb => cb());
  }
}

// ─── Types ───

export type IssueDomain = "campus" | "hostel";
export type IssueSeverity = "low" | "medium" | "high" | "critical";
export type IssueStatus =
  | "submitted"
  | "ai_validation_pending"
  | "ai_validated"
  | "community_review"
  | "community_supported"
  | "assigned"
  | "in_progress"
  | "resolved"
  | "disputed"
  | "closed"
  | "rejected";

export interface Issue {
  id: string;
  title: string;
  description: string;
  domain: IssueDomain;
  category: string;
  subcategory?: string;
  building: string;
  floor: string;
  area: string;
  severity: IssueSeverity;
  status: IssueStatus;
  reporterId: string;
  reporterName: string;
  assignedStaffId?: string;
  assignedStaffName?: string;
  imageUrl: string;
  upvotes: number;
  downvotes: number;
  supports: number;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  // AI fields
  detectedIssueType?: string;
  detectedObject?: string;
  severityPrediction?: IssueSeverity;
  imageRelevanceConfidence?: number;
  imageDescriptionMatchConfidence?: number;
  suspiciousFlag?: boolean;
  userVotes?: Record<string, "upvote" | "downvote" | "none">;
  userSupports?: Record<string, boolean>;
}

export interface TrustEntry {
  id: string;
  userId: string;
  action: string;
  points: number;
  timestamp: string;
  issueId?: string;
}

export interface Warning {
  id: string;
  userId: string;
  reason: string;
  severity: "soft" | "moderate" | "serious" | "severe" | "critical";
  issuedAt: string;
  issuedBy: string;
  active: boolean;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: "announcement" | "alert" | "feature_update" | "maintenance" | "policy_update" | "emergency";
  targetRole?: UserRole | "all";
  timestamp: string;
  read: boolean;
  ctaLabel?: string;
  ctaUrl?: string;
}

export interface FeatureRelease {
  id: string;
  title: string;
  description: string;
  releaseType: "system" | "campus";
  enabled: boolean;
  targetRoles: UserRole[];
  releasedAt: string;
  releasedBy: string;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  targetEntity: string;
  targetId: string;
  details: string;
  timestamp: string;
}

export interface Building {
  id: string;
  name: string;
  type: "academic" | "hostel" | "administrative" | "common";
  floors: string[];
  areas: string[];
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department?: string;
  enrollmentNo?: string;
  rollNo?: string;
  mobile?: string;
  batch?: string;
  hostelName?: string;
  roomNumber?: string;
  staffId?: string;
  facultyId?: string;
  assignedArea?: string;
  assignedHostels?: string[];
  trustPoints: number;
  warningCount: number;
  monthlyReportsUsed: number;
  monthlyReportLimit: number;
  accountStatus: "active" | "at_risk" | "restricted" | "suspended";
  createdAt: string;
  password?: string;
  passwordChangedAt?: string;
}

export interface SystemSettings {
  trustStartingPoints: number;
  monthlyReportLimit: number;
  communityThreshold: number;
  duplicateWindowHours: number;
  warningThresholds: { warnings: number; status: string; consequence: string }[];
  trustRewards: { action: string; points: number }[];
  trustPenalties: { action: string; points: number }[];
  // Operational Settings
  realtimeProtocol: boolean;
  visionAI: boolean;
  geofenceEnforcement: boolean;
  productionDebugging: boolean;
  realtimeSocket: boolean;
  protocolHardening: boolean;
  geofenceRadius: number;
  roleReportLimits: Record<string, number>;
  studentThreshold: number;
}

// ─── Buildings ───
export const BUILDINGS: Building[] = [
  { id: "b1", name: "Main Academic Block", type: "academic", floors: ["Ground", "1st", "2nd", "3rd"], areas: ["Classroom", "Lab", "Corridor", "Washroom"] },
  { id: "b2", name: "Science Block", type: "academic", floors: ["Ground", "1st", "2nd"], areas: ["Lab", "Classroom", "Office", "Corridor"] },
  { id: "b3", name: "Library Building", type: "academic", floors: ["Ground", "1st", "2nd"], areas: ["Reading Hall", "Stack Area", "Digital Lab", "Corridor"] },
  { id: "b4", name: "Admin Block", type: "administrative", floors: ["Ground", "1st"], areas: ["Office", "Conference Room", "Corridor", "Washroom"] },
  { id: "b5", name: "Canteen & Commons", type: "common", floors: ["Ground"], areas: ["Dining Hall", "Kitchen", "Outdoor Seating", "Walkway"] },
  { id: "h1", name: "Hostel A - Boys", type: "hostel", floors: ["Ground", "1st", "2nd", "3rd"], areas: ["Room", "Washroom", "Corridor", "Common Room", "Mess"] },
  { id: "h2", name: "Hostel B - Girls", type: "hostel", floors: ["Ground", "1st", "2nd", "3rd"], areas: ["Room", "Washroom", "Corridor", "Common Room", "Mess"] },
  { id: "h3", name: "Hostel C - PG", type: "hostel", floors: ["Ground", "1st", "2nd"], areas: ["Room", "Washroom", "Corridor", "Common Room"] },
];

export const CAMPUS_CATEGORIES = [
  "Electrical", "Plumbing", "Furniture", "Cleanliness", "Infrastructure", "Landscaping", "Safety", "IT/Network", "Other"
];

export const HOSTEL_CATEGORIES = [
  "Room Maintenance", "Washroom", "Water Supply", "Electrical", "Mess/Food", "Common Area", "Pest Control", "Security", "Other"
];

// ─── Users ───
export const MOCK_USERS: UserProfile[] = [
  { id: "00000000-0000-0000-0000-000000000001", name: "Arjun Mehta", email: "student@demo.campusvoice.app", role: "student", department: "Computer Science", enrollmentNo: "CS2023001", rollNo: "42", mobile: "9876543210", batch: "2023-27", trustPoints: 85, warningCount: 0, monthlyReportsUsed: 2, monthlyReportLimit: 7, accountStatus: "active", createdAt: "2026-01-15" },
  { id: "00000000-0000-0000-0000-000000000002", name: "Priya Sharma", email: "hosteller@demo.campusvoice.app", role: "hosteller", department: "Electronics", enrollmentNo: "EC2023015", rollNo: "15", mobile: "9876543211", batch: "2023-27", hostelName: "Hostel B - Girls", roomNumber: "B-204", trustPoints: 62, warningCount: 0, monthlyReportsUsed: 4, monthlyReportLimit: 7, accountStatus: "active", createdAt: "2026-01-15" },
  { id: "00000000-0000-0000-0000-000000000010", name: "Vikram Singh", email: "student2@demo.campusvoice.app", role: "student", department: "Mechanical", enrollmentNo: "ME2023009", rollNo: "09", mobile: "9876543220", batch: "2023-27", trustPoints: 45, warningCount: 0, monthlyReportsUsed: 1, monthlyReportLimit: 7, accountStatus: "active", createdAt: "2026-01-18" },
  { id: "00000000-0000-0000-0000-000000000011", name: "Ananya Iyer", email: "student3@demo.campusvoice.app", role: "student", department: "Computer Science", enrollmentNo: "CS2023045", rollNo: "45", mobile: "9876543221", batch: "2023-27", trustPoints: 38, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 7, accountStatus: "active", createdAt: "2026-01-20" },
  { id: "00000000-0000-0000-0000-000000000012", name: "Rohan Das", email: "student4@demo.campusvoice.app", role: "student", department: "Civil", enrollmentNo: "CV2023022", rollNo: "22", mobile: "9876543222", batch: "2023-27", trustPoints: 25, warningCount: 0, monthlyReportsUsed: 3, monthlyReportLimit: 7, accountStatus: "active", createdAt: "2026-01-22" },
  { id: "00000000-0000-0000-0000-000000000003", name: "Dr. Ramesh Iyer", email: "faculty@demo.campusvoice.app", role: "faculty", department: "Computer Science", facultyId: "FAC-CS-012", mobile: "9876543212", trustPoints: 95, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 99, accountStatus: "active", createdAt: "2026-01-10" },
  { id: "00000000-0000-0000-0000-000000000013", name: "Dr. Sarah Khan", email: "faculty2@demo.campusvoice.app", role: "faculty", department: "Electronics", facultyId: "FAC-EC-008", mobile: "9876543223", trustPoints: 78, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 99, accountStatus: "active", createdAt: "2026-01-12" },
  { id: "00000000-0000-0000-0000-000000000004", name: "Sunil Kumar", email: "staff@demo.campusvoice.app", role: "staff", staffId: "STF-MNT-005", mobile: "9876543213", assignedArea: "Main Academic Block, Science Block", trustPoints: 50, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 99, accountStatus: "active", createdAt: "2026-01-10" },
  { id: "00000000-0000-0000-0000-000000000005", name: "Mrs. Kavita Nair", email: "warden@demo.campusvoice.app", role: "warden", mobile: "9876543214", assignedHostels: ["Hostel B - Girls", "Hostel C - PG"], trustPoints: 50, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 99, accountStatus: "active", createdAt: "2026-01-10" },
  { id: "00000000-0000-0000-0000-000000000006", name: "Rajesh Gupta", email: "admin@demo.campusvoice.app", role: "admin", mobile: "9876543215", trustPoints: 50, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 99, accountStatus: "active", createdAt: "2026-01-01" },
  { id: "00000000-0000-0000-0000-000000000007", name: "System Developer", email: "developer@demo.campusvoice.app", role: "developer", mobile: "9876543216", trustPoints: 50, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 99, accountStatus: "active", createdAt: "2026-01-01" },
];

export const DEFAULT_SETTINGS: SystemSettings = {
  trustStartingPoints: 50,
  monthlyReportLimit: 7,
  communityThreshold: 5,
  duplicateWindowHours: 72,
  warningThresholds: [
    { warnings: 1, status: "Active", consequence: "Soft warning — notification only" },
    { warnings: 2, status: "At Risk", consequence: "Stronger warning — notification + alert" },
    { warnings: 3, status: "Restricted", consequence: "Temporary reporting restriction" },
    { warnings: 4, status: "High Risk", consequence: "High-risk flag, reduced access" },
    { warnings: 5, status: "Suspended", consequence: "Account suspended — cannot report or vote" },
  ],
  trustRewards: [
    { action: "Valid low severity report", points: 2 },
    { action: "Valid medium severity report", points: 4 },
    { action: "Valid high severity report", points: 6 },
    { action: "Valid critical severity report", points: 10 },
    { action: "Correct upvote", points: 1 },
    { action: "Correct downvote", points: 1 },
    { action: "Correct duplicate support", points: 1 },
  ],
  trustPenalties: [
    { action: "False report", points: -8 },
    { action: "Misleading report", points: -4 },
    { action: "Spam / irrelevant image", points: -10 },
    { action: "Malicious duplicate spam", points: -5 },
    { action: "Repeated suspicious voting", points: -2 },
  ],
  realtimeProtocol: true,
  visionAI: true,
  geofenceEnforcement: false,
  productionDebugging: false,
  realtimeSocket: true,
  protocolHardening: true,
  geofenceRadius: 450,
  roleReportLimits: {
    student: 7,
    hosteller: 7,
    faculty: 99
  },
  studentThreshold: 20,
};

// --- In-Memory State ---
let _issues: Issue[] = [];
let _trustHistory: TrustEntry[] = [];
let _warnings: Warning[] = [];
let _notifications: Notification[] = [];
let _featureReleases: FeatureRelease[] = [];
let _auditLogs: AuditLog[] = [];
let _settings: SystemSettings = { ...DEFAULT_SETTINGS };
let _users: UserProfile[] = [...MOCK_USERS];
let _idCounter = 1000;

function nextId() { 
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Robust fallback for UUID v4 generation in non-secure or older environments
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}



function saveState() {
  if (!IS_BROWSER) return;
  localStorage.setItem("cv_data_issues", JSON.stringify(_issues));
  localStorage.setItem("cv_data_trust", JSON.stringify(_trustHistory));
  localStorage.setItem("cv_data_warnings", JSON.stringify(_warnings));
  localStorage.setItem("cv_data_notifications", JSON.stringify(_notifications));
  localStorage.setItem("cv_data_features", JSON.stringify(_featureReleases));
  localStorage.setItem("cv_data_audits", JSON.stringify(_auditLogs));
  localStorage.setItem("cv_data_settings", JSON.stringify(_settings));
  localStorage.setItem("cv_data_users", JSON.stringify(_users));
}

function loadFromStorage<T>(key: string, defaultData: T): T {
  if (!IS_BROWSER) return defaultData;
  try {
    const stored = localStorage.getItem(`cv_data_${key}`);
    return stored ? JSON.parse(stored) : defaultData;
  } catch {
    return defaultData;
  }
}

// Initial hydration from storage
_issues = loadFromStorage("issues", []);
_trustHistory = loadFromStorage("trust", []);
_warnings = loadFromStorage("warnings", []);
_notifications = loadFromStorage("notifications", []);
_featureReleases = loadFromStorage("features", []);
_auditLogs = loadFromStorage("audits", []);
_settings = loadFromStorage("settings", { ...DEFAULT_SETTINGS });
_users = loadFromStorage("users", [...MOCK_USERS]);

export async function syncWithSupabase() {
  if (!IS_BROWSER) return;
  
  try {
    const [
      { data: issues },
      { data: users },
      { data: settings },
      { data: notifications },
      { data: trustHistory },
      { data: warnings },
      { data: auditLogs },
      { data: featureReleases }
    ] = await Promise.all([
      supabase.from("issues").select("*"),
      supabase.from("users").select("*"),
      supabase.from("settings").select("*").maybeSingle(),
      supabase.from("notifications").select("*"),
      supabase.from("trust_history").select("*"),
      supabase.from("warnings").select("*"),
      supabase.from("audit_logs").select("*"),
      supabase.from("feature_releases").select("*")
    ]);

    if (notifications) {
      _notifications = notifications.map(n => ({
        id: n.id,
        title: n.title,
        message: n.message,
        type: n.type,
        targetRole: n.target_role,
        timestamp: n.timestamp,
        read: n.is_read || n.read,
        ctaLabel: n.cta_label,
        ctaUrl: n.cta_url
      }));
    }

    if (trustHistory) {
      _trustHistory = trustHistory.map(t => ({
        id: t.id,
        userId: t.user_id,
        action: t.action,
        points: t.points,
        timestamp: t.timestamp
      }));
    }

    if (warnings) {
      _warnings = warnings.map(w => ({
        id: w.id,
        userId: w.user_id,
        reason: w.reason,
        severity: w.severity,
        issuedAt: w.issued_at,
        issuedBy: w.issued_by,
        active: w.active
      }));
    }

    if (auditLogs) {
      _auditLogs = auditLogs.map(l => ({
        id: l.id,
        actorId: l.actor_id,
        actorName: l.actor_name,
        actorRole: l.actor_role,
        action: l.action,
        targetEntity: l.target_entity,
        targetId: l.target_id,
        details: l.details,
        timestamp: l.timestamp
      }));
    }

    if (featureReleases) {
      _featureReleases = featureReleases;
    }

    if (issues) {
      _issues = issues.map(i => ({
        id: i.id,
        title: i.title,
        description: i.description,
        domain: i.domain,
        category: i.category,
        subcategory: i.subcategory,
        building: i.building,
        floor: i.floor,
        area: i.area,
        severity: i.severity,
        status: i.status,
        reporterId: i.reporter_id,
        reporterName: i.reporter_name,
        assignedStaffId: i.assigned_staff_id,
        assignedStaffName: i.assigned_staff_name,
        imageUrl: i.image_url,
        upvotes: i.upvotes || 0,
        downvotes: i.downvotes || 0,
        supports: i.supports || 0,
        createdAt: i.created_at,
        updatedAt: i.updated_at,
        resolvedAt: i.resolved_at,
        userVotes: i.user_votes || {},
        userSupports: i.user_supports || {},
        detectedIssueType: i.detected_issue_type,
        detectedObject: i.detected_object,
        severityPrediction: i.severity_prediction,
        imageRelevanceConfidence: i.image_relevance_confidence,
        imageDescriptionMatchConfidence: i.image_description_match_confidence,
        suspiciousFlag: i.suspicious_flag
      }));
    }

    if (users) {
      _users = users.map(u => ({
        ...u,
        enrollmentNo: u.enrollment_no,
        rollNo: u.roll_no,
        hostelName: u.hostel_name,
        roomNumber: u.room_number,
        staffId: u.staff_id,
        facultyId: u.faculty_id,
        assignedArea: u.assigned_area,
        assignedHostels: u.assigned_hostels,
        trustPoints: u.trust_points,
        warningCount: u.warning_count,
        monthlyReportsUsed: u.monthly_reports_used,
        monthlyReportLimit: u.monthly_report_limit,
        accountStatus: u.account_status,
        createdAt: u.created_at,
        password: u.password,
        passwordChangedAt: u.password_changed_at
      }));
    }

    if (settings) {
       _settings = {
         ...DEFAULT_SETTINGS,
         trustStartingPoints: settings.trust_starting_points,
         monthlyReportLimit: settings.monthly_report_limit,
         communityThreshold: settings.community_threshold,
         duplicateWindowHours: settings.duplicate_window_hours,
         warningThresholds: settings.warning_thresholds || DEFAULT_SETTINGS.warningThresholds,
         trustRewards: settings.trust_rewards || DEFAULT_SETTINGS.trustRewards,
         trustPenalties: settings.trust_penalties || DEFAULT_SETTINGS.trustPenalties,
         realtimeProtocol: settings.realtime_protocol || DEFAULT_SETTINGS.realtimeProtocol,
         visionAI: settings.vision_ai || DEFAULT_SETTINGS.visionAI,
         geofenceEnforcement: settings.geofence_enforcement || DEFAULT_SETTINGS.geofenceEnforcement,
         productionDebugging: settings.production_debugging || DEFAULT_SETTINGS.productionDebugging,
         realtimeSocket: settings.realtime_socket || DEFAULT_SETTINGS.realtimeSocket,
         protocolHardening: settings.protocol_hardening || DEFAULT_SETTINGS.protocolHardening,
         geofenceRadius: settings.geofence_radius || DEFAULT_SETTINGS.geofenceRadius,
         roleReportLimits: settings.role_report_limits || DEFAULT_SETTINGS.roleReportLimits,
         studentThreshold: settings.student_threshold || DEFAULT_SETTINGS.studentThreshold,
       };
    }

    // --- Active Realtime Subscriptions ---
    supabase
      .channel('global-updates')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'issues' },
        (payload) => {
          console.log('Realtime Issue Update:', payload.eventType, payload.new);
          const raw = payload.new as any;
          if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
            const mapped: Issue = {
              id: raw.id, title: raw.title, description: raw.description, domain: raw.domain,
              category: raw.category, subcategory: raw.subcategory, building: raw.building,
              floor: raw.floor, area: raw.area, severity: raw.severity, status: raw.status,
              reporterId: raw.reporter_id, reporterName: raw.reporter_name,
              assignedStaffId: raw.assigned_staff_id, assignedStaffName: raw.assigned_staff_name,
              imageUrl: raw.image_url, upvotes: raw.upvotes || 0, downvotes: raw.downvotes || 0,
              supports: raw.supports || 0, createdAt: raw.created_at, updatedAt: raw.updated_at,
              resolvedAt: raw.resolved_at, userVotes: raw.user_votes || {}, userSupports: raw.user_supports || {},
              detectedIssueType: raw.detected_issue_type, detectedObject: raw.detected_object,
              severityPrediction: raw.severity_prediction, imageRelevanceConfidence: raw.image_relevance_confidence,
              imageDescriptionMatchConfidence: raw.image_description_match_confidence, suspiciousFlag: raw.suspicious_flag
            };
            const idx = _issues.findIndex(i => i.id === mapped.id);
            if (idx >= 0) _issues[idx] = mapped; else _issues.unshift(mapped);
          } else if (payload.eventType === 'DELETE') {
            _issues = _issues.filter(i => i.id !== (payload.old as any).id);
          }
          notifyListeners();
          saveState();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'users' },
        (payload) => {
          console.log('Realtime User Update:', payload.eventType, payload.new);
          const raw = payload.new as any;
          if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
            const mapped: UserProfile = {
              ...raw,
              enrollmentNo: raw.enrollment_no, rollNo: raw.roll_no,
              hostelName: raw.hostel_name, roomNumber: raw.room_number,
              staffId: raw.staff_id, facultyId: raw.faculty_id,
              assignedArea: raw.assigned_area, assignedHostels: raw.assigned_hostels,
              trustPoints: raw.trust_points, warningCount: raw.warning_count,
              monthlyReportsUsed: raw.monthly_reports_used, monthlyReportLimit: raw.monthly_report_limit,
              accountStatus: raw.account_status, createdAt: raw.created_at,
              password: raw.password, passwordChangedAt: raw.password_changed_at
            };
            const idx = _users.findIndex(u => u.id === mapped.id);
            if (idx >= 0) {
              const oldUser = _users[idx];
              _users = [
                ..._users.slice(0, idx),
                { ...mapped },
                ..._users.slice(idx + 1)
              ];
            } else {
              _users = [..._users, mapped];
            }
          } else if (payload.eventType === 'DELETE') {
            _users = _users.filter(u => u.id !== (payload.old as any).id);
          }
          notifyListeners();
          saveState();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'settings' },
        (payload) => {
          console.log('Realtime Settings Update:', payload.new);
          const raw = payload.new as any;
          if (raw) {
            _settings = {
              ...DEFAULT_SETTINGS,
              trustStartingPoints: raw.trust_starting_points,
              monthlyReportLimit: raw.monthly_report_limit,
              communityThreshold: raw.community_threshold,
              duplicateWindowHours: raw.duplicate_window_hours,
              warningThresholds: raw.warning_thresholds || DEFAULT_SETTINGS.warningThresholds,
              trustRewards: raw.trust_rewards || DEFAULT_SETTINGS.trustRewards,
              trustPenalties: raw.trust_penalties || DEFAULT_SETTINGS.trustPenalties,
              geofenceRadius: raw.geofence_radius || DEFAULT_SETTINGS.geofenceRadius,
            };
            notifyListeners();
            saveState();
          }
        }
      )
      .subscribe();

    saveState();
    notifyListeners();
    return true;
  } catch (err) {
    console.error("Supabase sync failed:", err);
    return false;
  }
}

// ─── Operations ───

export function getIssues(filters?: { domain?: IssueDomain; status?: IssueStatus; reporterId?: string; assignedStaffId?: string; building?: string; severity?: IssueSeverity }): Issue[] {
  let result = [..._issues];
  if (filters?.domain) result = result.filter(i => i.domain === filters.domain);
  if (filters?.status) result = result.filter(i => i.status === filters.status);
  if (filters?.reporterId) result = result.filter(i => i.reporterId === filters.reporterId);
  if (filters?.assignedStaffId) result = result.filter(i => i.assignedStaffId === filters.assignedStaffId);
  if (filters?.building) result = result.filter(i => i.building === filters.building);
  if (filters?.severity) result = result.filter(i => i.severity === filters.severity);
  return result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function updateIssueStatus(id: string, status: IssueStatus, staffId?: string, staffName?: string): Issue | undefined {
  const issue = _issues.find(i => i.id === id);
  if (!issue) return undefined;
  issue.status = status;
  issue.updatedAt = new Date().toISOString();
  if (staffId) {
    issue.assignedStaffId = staffId;
    issue.assignedStaffName = staffName;
  }
  if (status === "resolved") issue.resolvedAt = new Date().toISOString();
  
  supabase.from("issues")
    .update({ 
      status, 
      assigned_staff_id: staffId, 
      assigned_staff_name: staffName, 
      resolved_at: issue.resolvedAt,
      updated_at: issue.updatedAt 
    })
    .eq("id", id)
    .then(({ error }) => { if (error) console.error("Supabase update error:", error); });

  saveState();
  notifyListeners();
  return issue;
}

export function voteIssue(id: string, type: "upvote" | "downvote", userId: string): Issue | undefined {
  const issue = _issues.find(i => i.id === id);
  if (!issue || !userId) return undefined;
  
  if (!issue.userVotes) issue.userVotes = {};
  const currentVote = issue.userVotes[userId];
  
  if (currentVote === type) {
    if (type === "upvote") issue.upvotes--;
    else issue.downvotes--;
    issue.userVotes[userId] = "none";
  } else {
    if (currentVote === "upvote") issue.upvotes--;
    if (currentVote === "downvote") issue.downvotes--;
    if (type === "upvote") issue.upvotes++;
    else issue.downvotes++;
    issue.userVotes[userId] = type;
  }
  
  issue.updatedAt = new Date().toISOString();
  
  if (issue.upvotes >= _settings.studentThreshold && issue.status === "community_review" && issue.domain === "campus") {
    issue.status = "assigned";
    // Notification for Staff
    addNotification({
      id: nextId(),
      title: "Threshold Reached",
      message: `A student report for ${issue.building} has reached ${_settings.studentThreshold} upvotes and is now escalated to staff.`,
      type: "alert",
      targetRole: "staff",
      timestamp: new Date().toISOString(),
      read: false
    });
  }

  // Warden Escalation for Hostels (10 Upvotes)
  if (issue.upvotes >= 10 && issue.status === "community_review" && issue.domain === "hostel") {
    issue.status = "assigned";
    addNotification({
      id: nextId(),
      title: "Critical Hub Escalation",
      message: `A residential report for ${issue.building} has reached 10 upvotes and is now escalated directly to the Warden.`,
      type: "alert",
      targetRole: "warden",
      timestamp: new Date().toISOString(),
      read: false
    });
  }

  supabase.from("issues")
    .update({ 
      upvotes: issue.upvotes, 
      downvotes: issue.downvotes,
      user_votes: issue.userVotes,
      updated_at: issue.updatedAt,
      status: issue.status
    })
    .eq("id", id)
    .then(({ error }) => { if (error) console.error("Supabase vote error:", error); });

  saveState();
  notifyListeners();
  return issue;
}

export function supportIssue(id: string, userId: string): Issue | undefined {
  const issue = _issues.find(i => i.id === id);
  if (!issue || !userId) return undefined;
  
  if (!issue.userSupports) issue.userSupports = {};
  if (issue.userSupports[userId]) return issue; 
  
  issue.supports++;
  issue.userSupports[userId] = true;
  issue.updatedAt = new Date().toISOString();

  supabase.from("issues")
    .update({ 
      supports: issue.supports, 
      user_supports: issue.userSupports,
      updated_at: issue.updatedAt 
    })
    .eq("id", id)
    .then(({ error }) => { if (error) console.error("Supabase support error:", error); });

  saveState();
  notifyListeners();
  return issue;
}

// ─── Stats Helpers ───
export function getIssueStats(filters?: { domain?: IssueDomain }) {
  let issues = [..._issues];
  if (filters?.domain) issues = issues.filter(i => i.domain === filters.domain);
  
  const total = issues.length;
  const byStatus: Record<string, number> = {};
  const bySeverity: Record<string, number> = {};
  const byCategory: Record<string, number> = {};
  const byBuilding: Record<string, number> = {};
  const byDomain: Record<string, number> = { campus: 0, hostel: 0 };
  
  issues.forEach(i => {
    byStatus[i.status] = (byStatus[i.status] || 0) + 1;
    bySeverity[i.severity] = (bySeverity[i.severity] || 0) + 1;
    byCategory[i.category] = (byCategory[i.category] || 0) + 1;
    byBuilding[i.building] = (byBuilding[i.building] || 0) + 1;
    byDomain[i.domain]++;
  });

  return { total, byStatus, bySeverity, byCategory, byBuilding, byDomain };
}

// ─── Exported Constants ───
export const STATUS_LABELS: Record<IssueStatus, string> = {
  submitted: "Submitted", ai_validation_pending: "AI Validation Pending", ai_validated: "AI Validated",
  community_review: "Community Review", community_supported: "Community Supported", assigned: "Assigned",
  in_progress: "In Progress", resolved: "Resolved", disputed: "Disputed", closed: "Closed", rejected: "Rejected"
};

export const STATUS_COLORS: Record<IssueStatus, string> = {
  submitted: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  ai_validation_pending: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  ai_validated: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400",
  community_review: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  community_supported: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  assigned: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400",
  in_progress: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  resolved: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  disputed: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  closed: "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400",
  rejected: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400",
};

export const SEVERITY_COLORS: Record<IssueSeverity, string> = {
  low: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  medium: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  high: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  critical: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
};

// Placeholder for other operations to maintain minimal interface
export function getUserById(id: string) { return _users.find(u => u.id === id); }
export function getUserByEmail(email: string) { return _users.find(u => u.email === email); }
export function addAuditLog(actorId: string, actorName: string, actorRole: UserRole, action: string, targetEntity: string, targetId: string, details: string) {
  const log = { id: nextId(), actorId, actorName, actorRole, action, targetEntity, targetId, details, timestamp: new Date().toISOString() };
  _auditLogs.unshift(log);
  
  supabase.from("audit_logs").insert([{
    id: log.id,
    actor_id: actorId,
    actor_name: actorName,
    actor_role: actorRole,
    action,
    target_entity: targetEntity,
    target_id: targetId,
    details,
    timestamp: log.timestamp
  }]).then(({ error }) => { if (error) console.error("Supabase audit error:", error); });

  saveState();
}
export function getFeatureReleases() { return _featureReleases; }
export function getNotifications(role?: UserRole) { return _notifications.filter(n => !n.targetRole || n.targetRole === "all" || n.targetRole === role); }
export function getWarnings(userId: string) { return _warnings.filter(w => w.userId === userId); }
export function getTrustHistory(userId: string) { return _trustHistory.filter(t => t.userId === userId); }
export function getUsers(filter?: { role?: UserRole }) {
  if (filter?.role) return _users.filter(u => u.role === filter.role);
  return _users;
}
export function getSettings() { return _settings; }
export function getAuditLogs() { return _auditLogs; }

export function markNotificationRead(id: string) {
  const notif = _notifications.find(n => n.id === id);
  if (notif) {
    notif.read = true;
    supabase.from("notifications").update({ read: true }).eq("id", id)
      .then(({ error }) => { if (error) console.error("Supabase read error:", error); });
    saveState();
    notifyListeners();
  }
}

export function markAllNotificationsRead(role?: UserRole | "all") {
  _notifications.forEach(n => {
    if (!role || role === "all" || n.targetRole === role || n.targetRole === "all") {
      n.read = true;
    }
  });

  const query = supabase.from("notifications").update({ read: true });
  if (role && role !== "all") {
    query.eq("target_role", role);
  }
  query.then(({ error }) => { if (error) console.error("Supabase mass read error:", error); });

  saveState();
  notifyListeners();
}

export function toggleFeature(id: string) {
  const feat = _featureReleases.find(f => f.id === id);
  if (feat) {
    feat.enabled = !feat.enabled;
    supabase.from("feature_releases").update({ enabled: feat.enabled }).eq("id", id)
      .then(({ error }) => { if (error) console.error("Supabase feature update error:", error); });
    saveState();
    notifyListeners();
  }
}

export function updateSettings(data: Partial<SystemSettings>) {
  _settings = { ..._settings, ...data };
  
  // Realtime Sync to Supabase
  supabase.from("settings")
    .upsert([{
      id: "singleton",
      monthly_report_limit: _settings.monthlyReportLimit,
      community_threshold: _settings.communityThreshold,
      duplicate_window_hours: _settings.duplicateWindowHours,
      warning_thresholds: JSON.stringify(_settings.warningThresholds),
      trust_rewards: JSON.stringify(_settings.trustRewards),
      trust_penalties: JSON.stringify(_settings.trustPenalties),
      realtime_protocol: _settings.realtimeProtocol,
      vision_ai: _settings.visionAI,
      geofence_enforcement: _settings.geofenceEnforcement,
      production_debugging: _settings.productionDebugging,
      realtime_socket: _settings.realtimeSocket,
      protocol_hardening: _settings.protocolHardening,
      geofence_radius: _settings.geofenceRadius,
      student_threshold: _settings.studentThreshold,
      role_report_limits: JSON.stringify(_settings.roleReportLimits)
    }], { onConflict: 'id' })
    .then(({ error }) => { if (error) console.error("Supabase settings update error:", error); });

  saveState();
  notifyListeners();
}

export function getCompleteState() {
  return {
    issues: _issues,
    users: _users,
    settings: _settings,
    notifications: _notifications,
    trustHistory: _trustHistory,
    warnings: _warnings,
    auditLogs: _auditLogs,
    featureReleases: _featureReleases
  };
}

export function restoreCompleteState(state: any) {
  if (state.issues) _issues = state.issues;
  if (state.users) _users = state.users;
  if (state.settings) _settings = state.settings;
  if (state.notifications) _notifications = state.notifications;
  if (state.trustHistory) _trustHistory = state.trustHistory;
  if (state.warnings) _warnings = state.warnings;
  if (state.auditLogs) _auditLogs = state.auditLogs;
  if (state.featureReleases) _featureReleases = state.featureReleases;
  
  saveState();
  notifyListeners();
  return true;
}

export function updateUser(id: string, data: Partial<UserProfile>): UserProfile | undefined {
  _users = _users.map(u => u.id === id ? { ...u, ...data } : u);
  const user = _users.find(u => u.id === id);
  if (!user) return undefined;
  
  // Realtime Update to Supabase
  const dbData: any = {};
  if (data.name) dbData.name = data.name;
  if (data.email) dbData.email = data.email;
  if (data.role) dbData.role = data.role;
  if (data.department) dbData.department = data.department;
  if (data.mobile) dbData.mobile = data.mobile;
  if (data.enrollmentNo !== undefined) dbData.enrollment_no = data.enrollmentNo;
  if (data.rollNo !== undefined) dbData.roll_no = data.rollNo;
  if (data.hostelName !== undefined) dbData.hostel_name = data.hostelName;
  if (data.roomNumber !== undefined) dbData.room_number = data.roomNumber;
  if (data.staffId !== undefined) dbData.staff_id = data.staffId;
  if (data.facultyId !== undefined) dbData.faculty_id = data.facultyId;
  if (data.assignedArea !== undefined) dbData.assigned_area = data.assignedArea;
  if (data.assignedHostels !== undefined) dbData.assigned_hostels = data.assignedHostels;
  if (data.trustPoints !== undefined) dbData.trust_points = data.trustPoints;
  if (data.warningCount !== undefined) dbData.warning_count = data.warningCount;
  if (data.monthlyReportsUsed !== undefined) dbData.monthly_reports_used = data.monthlyReportsUsed;
  if (data.monthlyReportLimit !== undefined) dbData.monthly_report_limit = data.monthlyReportLimit;
  if (data.accountStatus) dbData.account_status = data.accountStatus;
  if (data.password) dbData.password = data.password;
  if (data.passwordChangedAt) dbData.password_changed_at = data.passwordChangedAt;

  supabase.from("users")
    .update(dbData)
    .eq("id", id)
    .then(({ error }) => { if (error) console.error("Supabase user update error:", error); });

  saveState();
  notifyListeners();
  return user;
}

export function addNotification(notif: Notification) {
  _notifications.unshift(notif);
  
  supabase.from("notifications")
    .insert([{
      id: notif.id || nextId(),
      title: notif.title,
      message: notif.message,
      type: notif.type,
      target_role: notif.targetRole,
      timestamp: notif.timestamp,
      is_read: notif.read, // Use 'is_read' as per SQL schema
      cta_label: notif.ctaLabel || null,
      cta_url: notif.ctaUrl || null
    }])
    .then(({ error }) => { if (error) console.error("Supabase notification sync error:", error); });
    
  notifyListeners();
  saveState();
}

export function addUser(data: Omit<UserProfile, "id" | "createdAt" | "trustPoints" | "warningCount" | "monthlyReportsUsed" | "monthlyReportLimit" | "accountStatus">): UserProfile {
  const newUser: UserProfile = {
    ...data,
    id: crypto.randomUUID(), // Assume crypto is available in modern browsers/Next.js
    trustPoints: 50,
    warningCount: 0,
    monthlyReportsUsed: 0,
    monthlyReportLimit: 7,
    accountStatus: "active",
    createdAt: new Date().toISOString()
  };

  _users.push(newUser);

  // Realtime Insert to Supabase
  const dbData: any = {
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
    role: newUser.role,
    department: newUser.department || null,
    mobile: newUser.mobile || null,
    enrollment_no: newUser.enrollmentNo || null,
    roll_no: newUser.rollNo || null,
    hostel_name: newUser.hostelName || null,
    room_number: newUser.roomNumber || null,
    staff_id: newUser.staffId || null,
    faculty_id: newUser.facultyId || null,
    assigned_area: newUser.assignedArea || null,
    assigned_hostels: newUser.assignedHostels || null,
    trust_points: newUser.trustPoints,
    warning_count: newUser.warningCount,
    monthly_reports_used: newUser.monthlyReportsUsed,
    monthly_report_limit: newUser.monthlyReportLimit,
    account_status: newUser.accountStatus,
    created_at: newUser.createdAt,
    password: newUser.password || null,
    password_changed_at: newUser.passwordChangedAt || null
  };

  supabase.from("users")
    .insert([dbData])
    .then(({ error }) => { if (error) console.error("Supabase user insert error:", error); });

  saveState();
  notifyListeners();
  return newUser;
}

export function penalizeUser(userId: string, action: string) {
  const user = _users.find(u => u.id === userId);
  if (!user) return;
  
  const penalty = _settings.trustPenalties.find(p => p.action === action);
  const points = penalty ? penalty.points : -5;
  
  user.trustPoints += points;
  user.warningCount = (user.warningCount || 0) + 1;

  // Add to Trust History
  const entry = {
    id: nextId(),
    userId,
    action,
    points,
    timestamp: new Date().toISOString()
  };
  _trustHistory.unshift(entry);

  // Add to Warnings
  const warning: Warning = {
    id: nextId(),
    userId,
    reason: action,
    severity: Math.abs(points) >= 20 ? "serious" : "moderate",
    issuedAt: new Date().toISOString(),
    issuedBy: "Gemini AI Sentinel",
    active: true
  };
  _warnings.unshift(warning);

  // Supabase Sync: Trust History
  const payload = {
    id: entry.id,
    user_id: userId,
    action,
    points: points, 
    timestamp: entry.timestamp
  };

  supabase.from("trust_history").insert([payload]).then(({ error }) => { 
    if (error) {
      console.error("Supabase trust history error Details:", {
        errorMessage: error.message,
        errorCode: error.code,
        errorDetails: error.details,
        errorHint: error.hint,
        sentPayload: payload,
        fullError: error
      });
    }
  });

  // Supabase Sync: Warning
  supabase.from("warnings").insert([{
    id: warning.id,
    user_id: userId,
    reason: warning.reason,
    severity: warning.severity,
    issued_at: warning.issuedAt,
    issued_by: warning.issuedBy,
    active: warning.active
  }]).then(({ error }) => { if (error) console.error("Supabase warning sync error:", error); });

  // Supabase Sync: User profile (Points & Count)
  supabase.from("users").update({ 
    trust_points: user.trustPoints,
    warning_count: user.warningCount
  }).eq("id", userId).then(({ error }) => { if (error) console.error("Supabase user penalty error:", error); });
  
  saveState();
  notifyListeners();
}

export function addIssue(data: Omit<Issue, "id" | "status" | "upvotes" | "downvotes" | "supports" | "createdAt" | "updatedAt">): Issue {
  const reporter = _users.find(u => u.id === data.reporterId);
  const reporterRole = reporter?.role || "student";
  
  const newIssue: Issue = {
    ...data,
    id: nextId(),
    status: reporterRole === "faculty" ? "assigned" : "community_review",
    upvotes: 0,
    downvotes: 0,
    supports: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    userVotes: {},
    userSupports: {}
  };
  
  const isDuplicate = _issues.some(i => 
    i.building === data.building && 
    i.floor === data.floor && 
    i.category === data.category && 
    i.status !== "resolved" && 
    i.status !== "closed"
  );

  if (isDuplicate) {
    throw new Error("DUPLICATE_REPORT: A similar active incident is already recorded for this facility and category.");
  }
  
  _issues.unshift(newIssue);
  
  // Realtime Insert to Supabase - Mapping specifically to DB schema
  const insertPayload: any = {
    id: newIssue.id,
    title: newIssue.title,
    description: newIssue.description,
    domain: newIssue.domain,
    category: newIssue.category,
    subcategory: newIssue.subcategory || null,
    building: newIssue.building,
    floor: newIssue.floor,
    area: newIssue.area,
    severity: newIssue.severity,
    status: newIssue.status,
    reporter_id: newIssue.reporterId,
    reporter_name: newIssue.reporterName,
    reporter_role: reporterRole,
    image_url: newIssue.imageUrl,
    upvotes: 0,
    downvotes: 0,
    supports: 0,
    user_votes: {},
    user_supports: {},
    created_at: newIssue.createdAt,
    updated_at: newIssue.updatedAt,
    assigned_staff_id: newIssue.assignedStaffId || null,
    assigned_staff_name: newIssue.assignedStaffName || null,
    detected_issue_type: newIssue.detectedIssueType || null,
    detected_object: newIssue.detectedObject || null,
    severity_prediction: newIssue.severityPrediction || null,
    image_relevance_confidence: newIssue.imageRelevanceConfidence || null,
    image_description_match_confidence: newIssue.imageDescriptionMatchConfidence || null,
    suspicious_flag: newIssue.suspiciousFlag !== undefined ? newIssue.suspiciousFlag : null
  };

  supabase.from("issues")
    .insert([insertPayload])
    .then(({ error }) => { 
      if (error) {
        console.error("Supabase issue insert error:", error);
      } else if (reporter) {
        // Also update user's report count in DB
        supabase.from("users")
          .update({ monthly_reports_used: reporter.monthlyReportsUsed })
          .eq("id", reporter.id)
          .then(({ error: uError }) => { if (uError) console.error("User report count sync error:", uError); });
      }
    });

  saveState();
  notifyListeners();
  return newIssue;
}

export function deleteIssue(id: string): boolean {
  const index = _issues.findIndex(i => i.id === id);
  if (index === -1) return false;
  
  _issues.splice(index, 1);
  
  supabase.from("issues")
    .delete()
    .eq("id", id)
    .then(({ error }) => { if (error) console.error("Supabase delete error:", error); });

  saveState();
  notifyListeners();
  return true;
}

// Auto-sync on load
if (IS_BROWSER) {
  syncWithSupabase().catch(err => console.error("Initial Supabase sync failed:", err));
}
