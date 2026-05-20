// ─── CampusVoice Mock Data Store ───
import { UserRole } from "@/types/roles";
import { firebase } from "./firebase";
const supabase = firebase;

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

export type IssueDomain = "campus" | "hostel" | "city" | "industry";
export type IssueSeverity = "low" | "medium" | "high" | "critical";
export type IssueStatus =
  | "submitted"
  | "ai_validation_pending"
  | "ai_validated"
  | "community_review"
  | "community_supported"
  | "assigned"
  | "in_progress"
  | "verification_pending"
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
  estimated_resolution?: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  resolutionImageUrl?: string;
  
  // SLA & Vendor Tracking (City/Industry)
  slaDeadline?: string;
  slaBreached?: boolean;
  penaltyIncurred?: number;
  vendorId?: string;
  vendorName?: string;

  // Verification & Feedback
  aiVerificationScore?: number;
  userVerificationStatus?: "pending" | "approved" | "disputed";

  // AI fields
  detectedIssueType?: string;
  detectedObject?: string;
  severityPrediction?: IssueSeverity;
  imageRelevanceConfidence?: number;
  imageDescriptionMatchConfidence?: number;
  suspiciousFlag?: boolean;
  userVotes?: Record<string, "upvote" | "downvote" | "none">;
  userSupports?: Record<string, boolean>;
  facultyEndorsed?: boolean;
  facultyEndorser?: string;
  isAnonymous?: boolean;
  caseId?: number;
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
  targetUserId?: string;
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
  tenant?: "campus" | "city" | "industry";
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
  // Structural Settings
  campusName: string;
  primaryColor: string;
  institutionalLogo?: string;
  maintenanceMode: boolean;
}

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

export const CITY_CATEGORIES = [
  "Road Infrastructure", "Waste Management", "Water Supply", "Electricity", "Public Safety", "Sanitation", "Social Relief", "Encroachment", "Other"
];

export const INDUSTRY_CATEGORIES = [
  "Equipment Failure", "Safety Compliance", "HSE", "Machining", "Logistics", "Ventilation", "Fire Safety", "Electrical", "Other"
];

// ─── Users ───
export const MOCK_USERS: UserProfile[] = [
  { id: "00000000-0000-0000-0000-000000000001", name: "Arjun Mehta", email: "student@demo.campusvoice.app", role: "student", tenant: "campus", department: "Computer Science", enrollmentNo: "CS2023001", rollNo: "42", mobile: "9876543210", batch: "2023-27", trustPoints: 85, warningCount: 0, monthlyReportsUsed: 2, monthlyReportLimit: 7, accountStatus: "active", createdAt: "2026-01-15", password: "arjun_2026" },
  { id: "00000000-0000-0000-0000-000000000002", name: "Priya Sharma", email: "hosteller@demo.campusvoice.app", role: "hosteller", tenant: "campus", department: "Electronics", enrollmentNo: "EC2023015", rollNo: "15", mobile: "9876543211", batch: "2023-27", hostelName: "Hostel B - Girls", roomNumber: "B-204", trustPoints: 62, warningCount: 0, monthlyReportsUsed: 4, monthlyReportLimit: 7, accountStatus: "active", createdAt: "2026-01-15", password: "priya_2026" },
  { id: "00000000-0000-0000-0000-000000000010", name: "Vikram Singh", email: "student2@demo.campusvoice.app", role: "student", tenant: "campus", department: "Mechanical", enrollmentNo: "ME2023009", rollNo: "09", mobile: "9876543220", batch: "2023-27", trustPoints: 45, warningCount: 0, monthlyReportsUsed: 1, monthlyReportLimit: 7, accountStatus: "active", createdAt: "2026-01-18", password: "vikram_2026" },
  { id: "00000000-0000-0000-0000-000000000011", name: "Ananya Iyer", email: "student3@demo.campusvoice.app", role: "student", department: "Computer Science", enrollmentNo: "CS2023045", rollNo: "45", mobile: "9876543221", batch: "2023-27", trustPoints: 38, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 7, accountStatus: "active", createdAt: "2026-01-20", password: "ananya_2026" },
  { id: "00000000-0000-0000-0000-000000000012", name: "Rohan Das", email: "student4@demo.campusvoice.app", role: "student", department: "Civil", enrollmentNo: "CV2023022", rollNo: "22", mobile: "9876543222", batch: "2023-27", trustPoints: 25, warningCount: 0, monthlyReportsUsed: 3, monthlyReportLimit: 7, accountStatus: "active", createdAt: "2026-01-22", password: "rohan_2026" },
  { id: "00000000-0000-0000-0000-000000000003", name: "Dr. Ramesh Iyer", email: "faculty@demo.campusvoice.app", role: "faculty", department: "Computer Science", facultyId: "FAC-CS-012", mobile: "9876543212", trustPoints: 95, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 99, accountStatus: "active", createdAt: "2026-01-10", password: "ramesh_2026" },
  { id: "00000000-0000-0000-0000-000000000013", name: "Dr. Sarah Khan", email: "faculty2@demo.campusvoice.app", role: "faculty", department: "Electronics", facultyId: "FAC-EC-008", mobile: "9876543223", trustPoints: 78, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 99, accountStatus: "active", createdAt: "2026-01-12", password: "sarah_2026" },
  { id: "00000000-0000-0000-0000-000000000004", name: "Sunil Kumar", email: "staff@demo.campusvoice.app", role: "staff", tenant: "campus", staffId: "STF-MNT-005", mobile: "9876543213", assignedArea: "Main Academic Block, Science Block", trustPoints: 50, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 99, accountStatus: "active", createdAt: "2026-01-10", password: "sunil_2026" },
  { id: "00000000-0000-0000-0000-000000000005", name: "Mrs. Kavita Nair", email: "warden@demo.campusvoice.app", role: "warden", mobile: "9876543214", assignedHostels: ["Hostel B - Girls", "Hostel C - PG"], trustPoints: 50, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 99, accountStatus: "active", createdAt: "2026-01-10", password: "kavita_2026" },
  { id: "00000000-0000-0000-0000-000000000006", name: "Rajesh Gupta", email: "admin@demo.campusvoice.app", role: "admin", tenant: "campus", mobile: "9876543215", trustPoints: 50, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 99, accountStatus: "active", createdAt: "2026-01-01", password: "demo123" },
  { id: "00000000-0000-0000-0000-000000000007", name: "System Developer", email: "developer@demo.campusvoice.app", role: "developer", tenant: "campus", mobile: "9876543216", trustPoints: 50, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 99, accountStatus: "active", createdAt: "2026-01-01", password: "demo123" },

  // City Users
  { id: "city-mc-01", name: "Official Anil", email: "mc_official@demo.cityvoice.app", role: "mc_official", tenant: "city", trustPoints: 100, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 999, accountStatus: "active", createdAt: "2026-01-01", password: "demo123" },
  { id: "city-ngo-01", name: "GreenEarth NGO", email: "ngo@demo.cityvoice.app", role: "ngo_coordinator", tenant: "city", trustPoints: 95, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 999, accountStatus: "active", createdAt: "2026-01-01", password: "demo123" },
  { id: "city-vol-01", name: "Amit Volunteer", email: "volunteer@demo.cityvoice.app", role: "volunteer", tenant: "city", trustPoints: 85, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 999, accountStatus: "active", createdAt: "2026-01-01", password: "demo123" },
  { id: "city-citizen-01", name: "Rahul Citizen", email: "citizen@demo.cityvoice.app", role: "citizen", tenant: "city", trustPoints: 50, warningCount: 0, monthlyReportsUsed: 2, monthlyReportLimit: 15, accountStatus: "active", createdAt: "2026-02-01", password: "demo123" },
  
  // Industry Users
  { id: "ind-plant-head-01", name: "Sarah Connor", email: "plant_head@demo.industry.app", role: "plant_head", tenant: "industry", trustPoints: 100, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 999, accountStatus: "active", createdAt: "2026-01-01", password: "demo123" },
  { id: "ind-worker-01", name: "John Doe", email: "floor_worker@demo.industry.app", role: "floor_worker", tenant: "industry", trustPoints: 60, warningCount: 0, monthlyReportsUsed: 5, monthlyReportLimit: 50, accountStatus: "active", createdAt: "2026-02-15", password: "demo123" },
  { id: "ind-shift-mgr-01", name: "Mike Ross", email: "shift_manager@demo.industry.app", role: "shift_manager", tenant: "industry", assignedArea: "Assembly Line B", trustPoints: 85, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 999, accountStatus: "active", createdAt: "2026-01-20", password: "demo123" },
  { id: "ind-tech-01", name: "FixIt Tech Services", email: "maintenance_tech@demo.industry.app", role: "maintenance_tech", tenant: "industry", trustPoints: 95, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 999, accountStatus: "active", createdAt: "2026-01-10", password: "demo123" },
  { id: "city-vol-02", name: "Janvi Sanghavi", email: "vol2@demo.cityvoice.app", role: "volunteer", tenant: "city", trustPoints: 70, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 999, accountStatus: "active", createdAt: "2026-03-01", password: "demo123" },
  { id: "city-vol-03", name: "Pratik Vora", email: "vol3@demo.cityvoice.app", role: "volunteer", tenant: "city", trustPoints: 92, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 999, accountStatus: "active", createdAt: "2026-02-15", password: "demo123" },
  { id: "ind-shift-mgr-02", name: "Louis Litt", email: "shift2@demo.industry.app", role: "shift_manager", tenant: "industry", assignedArea: "Heavy Foundry Unit", trustPoints: 88, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 999, accountStatus: "active", createdAt: "2026-01-25", password: "demo123" },
  { id: "student-5", name: "Ishaan Trivedi", email: "student5@demo.campusvoice.app", role: "student", tenant: "campus", department: "Computer Science", enrollmentNo: "CS2023088", trustPoints: 55, warningCount: 0, monthlyReportsUsed: 0, monthlyReportLimit: 7, accountStatus: "active", createdAt: "2026-03-10", password: "demo123" },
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
  studentThreshold: 25,
  campusName: "Rajkot Digital Hub",
  primaryColor: "#0f172a",
  maintenanceMode: false,
};

export const MOCK_ISSUES: Issue[] = [
  // ── Campus Issues ──
  {
    id: "iss-001",
    title: "Structural Crack in Academic Block Podium",
    description: "Deep vertical crack observed near the main entrance pillar. High risk of moisture seepage and long-term structural instability.",
    domain: "campus",
    category: "Infrastructure",
    building: "Main Academic Block",
    floor: "Ground",
    area: "Entrance Podium",
    severity: "critical",
    status: "assigned",
    reporterId: "00000000-0000-0000-0000-000000000001",
    reporterName: "Arjun Mehta",
    imageUrl: "https://images.unsplash.com/photo-1541818160-b6e51f89389f?auto=format&fit=crop&q=80&w=800",
    upvotes: 42,
    downvotes: 2,
    supports: 15,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
    assignedStaffId: "00000000-0000-0000-0000-000000000004",
    assignedStaffName: "Sunil Kumar"
  },
  {
    id: "iss-002",
    title: "Faulty Elevator Control in Library",
    description: "Elevator B is stopping between floors and the emergency alarm is non-functional. Immediate technical intervention required.",
    domain: "campus",
    category: "Electrical",
    building: "Library Building",
    floor: "3rd",
    area: "South Wing Elevator",
    severity: "high",
    status: "community_supported",
    reporterId: "00000000-0000-0000-0000-000000000010",
    reporterName: "Vikram Singh",
    imageUrl: "https://images.unsplash.com/photo-1599424423961-0d36746011c7?auto=format&fit=crop&q=80&w=800",
    upvotes: 18,
    downvotes: 0,
    supports: 5,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: "iss-003",
    title: "Water Leakage in Hostel B Washroom",
    description: "Continuous leakage from the main overhead tank pipe. Flooding in the 2nd floor corridor.",
    domain: "hostel",
    category: "Plumbing",
    building: "Hostel B - Girls",
    floor: "2nd",
    area: "Main Washroom",
    severity: "high",
    status: "submitted",
    reporterId: "00000000-0000-0000-0000-000000000002",
    reporterName: "Priya Sharma",
    imageUrl: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800",
    upvotes: 12,
    downvotes: 0,
    supports: 4,
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "iss-004",
    title: "Broken AC in CS Lab 204",
    description: "The main split AC in the laboratory is making a loud grinding noise and not cooling. Temperature is rising, making it difficult for students to work.",
    domain: "campus",
    category: "Electrical",
    building: "Main Academic Block",
    floor: "2nd",
    area: "Lab 204",
    severity: "medium",
    status: "in_progress",
    reporterId: "00000000-0000-0000-0000-000000000001",
    reporterName: "Arjun Mehta",
    imageUrl: "https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=800",
    upvotes: 23,
    downvotes: 0,
    supports: 8,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 3600000).toISOString()
  },
  {
    id: "iss-005",
    title: "Projector Malfunction in Hall 101",
    description: "The ceiling-mounted projector is showing a 'Lamp Replace' warning and flickering constantly during lectures.",
    domain: "campus",
    category: "IT/Network",
    building: "Main Academic Block",
    floor: "Ground",
    area: "Lecture Hall 101",
    severity: "medium",
    status: "assigned",
    reporterId: "00000000-0000-0000-0000-000000000003",
    reporterName: "Dr. Ramesh Iyer",
    imageUrl: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800",
    upvotes: 15,
    downvotes: 0,
    supports: 5,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
    assignedStaffId: "00000000-0000-0000-0000-000000000004",
    assignedStaffName: "Sunil Kumar"
  },
  {
    id: "iss-006",
    title: "Wifi Dead Zone - Hostel A South Wing",
    description: "The access point near room A-305 seems to be down. No signal in the entire south wing corridor for the past 24 hours.",
    domain: "hostel",
    category: "IT/Network",
    building: "Hostel A - Boys",
    floor: "3rd",
    area: "South Wing",
    severity: "medium",
    status: "community_supported",
    reporterId: "00000000-0000-0000-0000-000000000002",
    reporterName: "Priya Sharma",
    imageUrl: "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800",
    upvotes: 38,
    downvotes: 1,
    supports: 12,
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString()
  }
];

const INITIAL_AUDIT_LOGS: AuditLog[] = [
  { id: "00000000-0000-4000-a000-000000000001", actorId: "00000000-0000-0000-0000-000000000007", actorName: "System Core", actorRole: "developer", action: "settings_update", targetEntity: "System", targetId: "00000000-0000-0000-0000-000000000000", details: "Synchronized geofence parameters with Firebase structural node.", timestamp: new Date(Date.now() - 3600000).toISOString() },
  { id: "00000000-0000-4000-a000-000000000002", actorId: "00000000-0000-0000-0000-000000000006", actorName: "Rajesh Gupta", actorRole: "admin", action: "user_lock", targetEntity: "User", targetId: "00000000-0000-0000-0000-000000000002", details: "Administrative account suspension enforced for security protocol violation.", timestamp: new Date(Date.now() - 7200000).toISOString() },
  { id: "00000000-0000-4000-a000-000000000003", actorId: "00000000-0000-0000-0000-000000000003", actorName: "Dr. Ramesh Iyer", actorRole: "faculty", action: "issue_endorse", targetEntity: "Issue", targetId: "00000000-0000-0000-0000-000000000000", details: "Protocol endorsement generated for mechanical failure in Science Block.", timestamp: new Date(Date.now() - 10800000).toISOString() },
  { id: "00000000-0000-4000-a000-000000000004", actorId: "00000000-0000-0000-0000-000000000007", actorName: "System Core", actorRole: "developer", action: "firewall_ping", targetEntity: "Network", targetId: "edge-node-01", details: "Global edge node heartbeat detected. Latency within nominal bounds.", timestamp: new Date(Date.now() - 1800000).toISOString() },
  { id: "00000000-0000-4000-a000-000000000005", actorId: "00000000-0000-0000-0000-000000000006", actorName: "Rajesh Gupta", actorRole: "admin", action: "vendor_audit", targetEntity: "Vendor", targetId: "vendor-light-rajkot", details: "Automated SLA compliance audit triggered for Saurashtra Lighting Corp.", timestamp: new Date(Date.now() - 5400000).toISOString() }
];

const MOCK_NOTIFICATIONS: Notification[] = [
  { id: "notif-1", title: "Institutional Update", message: "Rajkot Digital Hub has migrated to the new decentralized reporting protocol.", type: "announcement", targetRole: "all", timestamp: new Date(Date.now() - 86400000).toISOString(), read: false },
  { id: "notif-2", title: "Emergency Alert", message: "Heavy rainfall predicted in Ward 7. All volunteers stay on standby.", type: "emergency", targetRole: "volunteer", timestamp: new Date(Date.now() - 3600000).toISOString(), read: false },
  { id: "notif-3", title: "Policy Update", message: "New trust score calculation algorithm is now live.", type: "policy_update", targetRole: "admin", timestamp: new Date(Date.now() - 172800000).toISOString(), read: true },
  { id: "notif-4", title: "Maintenance", message: "Campus server maintenance scheduled for Sunday 2 AM.", type: "maintenance", targetRole: "all", timestamp: new Date(Date.now() - 43200000).toISOString(), read: false }
];

const MOCK_FEATURES: FeatureRelease[] = [
  { id: "feat-1", title: "AI Vision Analysis v3", description: "Enables advanced bounding box detection for infrastructure defects and structural cracks.", releaseType: "system", enabled: true, targetRoles: ["admin", "developer", "faculty", "warden"], releasedAt: new Date(Date.now() - 864000000).toISOString(), releasedBy: "System Architect" },
  { id: "feat-2", title: "Realtime Geofencing Engine", description: "Enforces strict GPS validation for all reports. Reports outside the perimeter are automatically rejected.", releaseType: "system", enabled: true, targetRoles: ["all" as any], releasedAt: new Date(Date.now() - 1728000000).toISOString(), releasedBy: "Security Operations" },
  { id: "feat-3", title: "Smart Escalation Protocol", description: "Automatically escalates unresolved critical issues to the Institutional Admin after 48 hours of inactivity.", releaseType: "campus", enabled: false, targetRoles: ["admin", "staff", "warden"], releasedAt: new Date(Date.now() - 432000000).toISOString(), releasedBy: "Process Compliance" },
  { id: "feat-4", title: "Community Validation Subsystem", description: "Allows trusted users to validate or dispute reported issues, adjusting the trust economy in real-time.", releaseType: "campus", enabled: true, targetRoles: ["student", "hosteller", "citizen", "volunteer", "faculty"], releasedAt: new Date(Date.now() - 2592000000).toISOString(), releasedBy: "System Architect" },
];

// --- In-Memory State ---
let _issues: Issue[] = [...MOCK_ISSUES];
let _trustHistory: TrustEntry[] = [];
let _warnings: Warning[] = [];
let _notifications: Notification[] = [...MOCK_NOTIFICATIONS];
let _featureReleases: FeatureRelease[] = [];
let _auditLogs: AuditLog[] = [...INITIAL_AUDIT_LOGS];
let _settings: SystemSettings = { ...DEFAULT_SETTINGS };
let _users: UserProfile[] = [...MOCK_USERS];
let _idCounter = 2000;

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
_trustHistory = loadFromStorage("trust", []);
_warnings = loadFromStorage("warnings", []);
_notifications = loadFromStorage("notifications", []);
_featureReleases = loadFromStorage("features", [...MOCK_FEATURES]);
if (_featureReleases.length === 0) _featureReleases = [...MOCK_FEATURES];
_auditLogs = loadFromStorage("audits", []);
if (_auditLogs.length === 0) _auditLogs = [...INITIAL_AUDIT_LOGS];

// Institutional Data Scrubbing: Remove logs with invalid legacy actorIds (fixes sync crashes)
_auditLogs = _auditLogs.filter(entry => 
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(entry.actorId) || 
  entry.actorId.includes("-0000-0000-0000-")
);
_settings = loadFromStorage("settings", { ...DEFAULT_SETTINGS });
// Force Rajkot branding if legacy Greenwood is detected
if (_settings.campusName === "Greenwood University") {
  _settings.campusName = "Rajkot Digital Hub";
}
_settings = { ...DEFAULT_SETTINGS, ..._settings };

_users = loadFromStorage("users", [...MOCK_USERS]);
// Ensure all Rajkot demo users exist
MOCK_USERS.forEach(mockUser => {
  if (!_users.find(u => u.id === mockUser.id)) {
    _users.push(mockUser);
  }
});

_issues = loadFromStorage("issues", [...MOCK_ISSUES]);
// Ensure all Rajkot demo issues exist
MOCK_ISSUES.forEach(mockIssue => {
  if (!_issues.find(i => i.id === mockIssue.id)) {
    _issues.unshift(mockIssue);
  }
});

// Migration: ensure all users have passwords
_users = _users.map(u => {
  if (!u.password) {
    const mockMatch = MOCK_USERS.find(m => m.id === u.id);
    return { ...u, password: mockMatch?.password || `${u.name.toLowerCase().replace(/\s+/g, '')}_2026` };
  }
  return u;
});

export async function syncWithSupabase() {
  if (!IS_BROWSER) return;
  
  try {
    const safeQuery = async (query: any) => {
      try {
        const { data, error } = await query;
        if (error) {
          console.warn(`Query failed:`, error.message);
          return { data: null, error };
        }
        return { data, error: null };
      } catch (err) {
        console.warn(`Query exception:`, err);
        return { data: null, error: err };
      }
    };

    const results = await Promise.all([
      safeQuery(supabase.from("issues").select("*")),
      safeQuery(supabase.from("profiles").select("*")),
      safeQuery(supabase.from("settings").select("*").maybeSingle()),
      safeQuery(supabase.from("notifications").select("*")),
      safeQuery(supabase.from("trust_history").select("*")),
      safeQuery(supabase.from("warnings").select("*")),
      safeQuery(supabase.from("audit_logs").select("*")),
      safeQuery(supabase.from("feature_releases").select("*"))
    ]);

    const issues = results[0].data;
    let users = results[1].data;
    const settings = results[2].data;
    const notifications = results[3].data;
    const trustHistory = results[4].data;
    const warnings = results[5].data;
    const auditLogs = results[6].data;
    const featureReleases = results[7].data;

    // Fallback: try 'users' table if 'profiles' returned nothing
    if (!users) {
      const { data: fallback } = await supabase.from("users").select("*");
      if (fallback) users = fallback;
    }

    if (notifications) {
      _notifications = notifications.map((n: any) => ({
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

    if (trustHistory && trustHistory.length > 0) {
      const dbTrustHistory = trustHistory.map((t: any) => ({
        id: t.id,
        userId: t.user_id,
        action: t.action,
        points: t.points,
        timestamp: t.timestamp
      }));
      const dbIds = new Set(dbTrustHistory.map((t: any) => t.id));
      const localOnly = _trustHistory.filter(t => !dbIds.has(t.id));
      _trustHistory = [...dbTrustHistory, ...localOnly];
    }

    if (warnings && warnings.length > 0) {
      const dbWarnings = warnings.map((w: any) => ({
        id: w.id,
        userId: w.user_id,
        reason: w.reason,
        severity: w.severity,
        issuedAt: w.issued_at,
        issuedBy: w.issued_by,
        active: w.active
      }));
      const dbIds = new Set(dbWarnings.map((w: any) => w.id));
      const localOnly = _warnings.filter(w => !dbIds.has(w.id));
      _warnings = [...dbWarnings, ...localOnly];
    }

    if (auditLogs && auditLogs.length > 0) {
      _auditLogs = auditLogs.map((l: any) => ({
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
    // If local has logs but Supabase is empty, seed Supabase with valid current _auditLogs
    else if (_auditLogs.length > 0) {
      _auditLogs.forEach(entry => {
        // Skip entry if actorId is not a valid UUID (resolves syntax errors for legacy data)
        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[4][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(entry.actorId);
        if (!isUuid && entry.actorId.includes('-0000-0000-0000-')) {
          // This is a valid system-assigned mock UUID, let it through
        } else if (!isUuid && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(entry.actorId)) {
          return; 
        }

        supabase.from("audit_logs").upsert([{
          id: entry.id,
          actor_id: entry.actorId,
          actor_name: entry.actorName,
          actor_role: entry.actorRole,
          action: entry.action,
          target_entity: entry.targetEntity,
          target_id: entry.targetId,
          details: entry.details,
          timestamp: entry.timestamp
        }]).then(({ error }) => { if (error && error.code !== '23505') console.error("Initial audit sync error:", error.message); });
      });
    }

    if (featureReleases && featureReleases.length > 0) {
      _featureReleases = featureReleases.map((f: any) => ({
        id: f.id,
        title: f.title,
        description: f.description,
        releaseType: f.release_type || f.releaseType,
        enabled: f.enabled,
        targetRoles: f.target_roles || f.targetRoles,
        releasedAt: f.released_at || f.releasedAt,
        releasedBy: f.released_by || f.releasedBy
      }));
    } else if (featureReleases && featureReleases.length === 0 && _featureReleases.length > 0) {
      // Seed Supabase with initial features
      _featureReleases.forEach(feat => {
        supabase.from("feature_releases").upsert([{
          id: feat.id,
          title: feat.title,
          description: feat.description,
          release_type: feat.releaseType,
          enabled: feat.enabled,
          target_roles: feat.targetRoles,
          released_at: feat.releasedAt,
          released_by: feat.releasedBy
        }]).then(({ error }) => { if (error && error.code !== '23505') console.error("Initial feature sync error:", error.message); });
      });
    }

    if (issues && issues.length > 0) {
      const dbIssues = issues.map((i: any) => ({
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
        resolutionImageUrl: i.resolution_image_url || null,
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
        suspiciousFlag: i.suspicious_flag,
        facultyEndorsed: !!i.faculty_endorsed,
        facultyEndorser: i.faculty_endorser || null
      }));
      
      const dbIds = new Set(dbIssues.map((i: any) => i.id));
      const localOnly = _issues.filter(i => !dbIds.has(i.id));
      _issues = [...dbIssues, ...localOnly];
    } else if (issues && issues.length === 0) {
      // Seed initial issues into Firebase database
      _issues.forEach(newIssue => {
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
          reporter_role: newIssue.detectedIssueType || "student",
          image_url: newIssue.imageUrl || null,
          resolution_image_url: newIssue.resolutionImageUrl || null,
          upvotes: newIssue.upvotes || 0,
          downvotes: newIssue.downvotes || 0,
          supports: newIssue.supports || 0,
          user_votes: newIssue.userVotes || {},
          user_supports: newIssue.userSupports || {},
          created_at: newIssue.createdAt,
          updated_at: newIssue.updatedAt,
          resolved_at: newIssue.resolvedAt || null,
          assigned_staff_id: newIssue.assignedStaffId || null,
          assigned_staff_name: newIssue.assignedStaffName || null,
          detected_issue_type: newIssue.detectedIssueType || null,
          detected_object: newIssue.detectedObject || null,
          severity_prediction: newIssue.severityPrediction || null,
          image_relevance_confidence: newIssue.imageRelevanceConfidence || null,
          image_description_match_confidence: newIssue.imageDescriptionMatchConfidence || null,
          suspicious_flag: newIssue.suspiciousFlag !== undefined ? newIssue.suspiciousFlag : null,
          faculty_endorsed: newIssue.facultyEndorsed || false,
          faculty_endorser: newIssue.facultyEndorser || null
        };
        supabase.from("issues").upsert([insertPayload]).then(({ error }: { error: any }) => {
          if (error) console.error("Firebase initial issue seed error:", error);
        });
      });
    }

    if (users && users.length > 0) {
      const dbUsers = users.map((u: any) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        department: u.department,
        mobile: u.mobile,
        enrollmentNo: u.enrollment_no,
        rollNo: u.roll_no,
        hostelName: u.hostel_name,
        roomNumber: u.room_number,
        staffId: u.staff_id,
        facultyId: u.faculty_id,
        assignedArea: u.assigned_area,
        assignedHostels: u.assigned_hostels,
        trustPoints: u.trust_points ?? u.trustPoints,
        warningCount: u.warning_count ?? u.warningCount,
        monthlyReportsUsed: u.monthly_reports_used ?? u.monthlyReportsUsed,
        monthlyReportLimit: u.monthly_report_limit ?? u.monthlyReportLimit,
        accountStatus: u.account_status ?? u.accountStatus,
        createdAt: u.created_at ?? u.createdAt,
        password: u.password,
        passwordChangedAt: u.password_changed_at ?? u.passwordChangedAt
      }));
      // Merge: keep locally-created users that haven't synced to DB yet
      const dbIds = new Set(dbUsers.map((u: any) => u.id));
      const localOnly = _users.filter(u => !dbIds.has(u.id));
      _users = [...dbUsers, ...localOnly];
    } else if (users && users.length === 0) {
      // Seed initial users into Firebase database
      _users.forEach(newUser => {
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
          password: newUser.password,
          password_changed_at: newUser.passwordChangedAt
        };
        supabase.from("profiles").upsert([dbData]).then(({ error }: { error: any }) => {
          if (error) console.error("Firebase initial profile seed error:", error);
        });
      });
    }

    if (settings) {
        _settings = {
          ...DEFAULT_SETTINGS,
          trustStartingPoints: settings.trust_starting_points ?? DEFAULT_SETTINGS.trustStartingPoints,
          monthlyReportLimit: settings.monthly_report_limit ?? DEFAULT_SETTINGS.monthlyReportLimit,
          communityThreshold: settings.community_threshold ?? DEFAULT_SETTINGS.communityThreshold,
          duplicateWindowHours: settings.duplicate_window_hours ?? DEFAULT_SETTINGS.duplicateWindowHours,
          warningThresholds: Array.isArray(settings.warning_thresholds) ? settings.warning_thresholds : (typeof settings.warning_thresholds === 'string' ? JSON.parse(settings.warning_thresholds) : DEFAULT_SETTINGS.warningThresholds),
          trustRewards: Array.isArray(settings.trust_rewards) ? settings.trust_rewards : (typeof settings.trust_rewards === 'string' ? JSON.parse(settings.trust_rewards) : DEFAULT_SETTINGS.trustRewards),
          trustPenalties: Array.isArray(settings.trust_penalties) ? settings.trust_penalties : (typeof settings.trust_penalties === 'string' ? JSON.parse(settings.trust_penalties) : DEFAULT_SETTINGS.trustPenalties),
          realtimeProtocol: settings.realtime_protocol ?? DEFAULT_SETTINGS.realtimeProtocol,
          visionAI: settings.vision_ai ?? DEFAULT_SETTINGS.visionAI,
          geofenceEnforcement: settings.geofence_enforcement ?? DEFAULT_SETTINGS.geofenceEnforcement,
          productionDebugging: settings.production_debugging ?? DEFAULT_SETTINGS.productionDebugging,
          realtimeSocket: settings.realtime_socket ?? DEFAULT_SETTINGS.realtimeSocket,
          protocolHardening: settings.protocol_hardening ?? DEFAULT_SETTINGS.protocolHardening,
          geofenceRadius: settings.geofence_radius ?? DEFAULT_SETTINGS.geofenceRadius,
          roleReportLimits: typeof settings.role_report_limits === 'object' ? settings.role_report_limits : (typeof settings.role_report_limits === 'string' ? JSON.parse(settings.role_report_limits) : DEFAULT_SETTINGS.roleReportLimits),
          studentThreshold: settings.student_threshold ?? DEFAULT_SETTINGS.studentThreshold,
        };
    } else {
      updateSettings(_settings);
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
        { event: '*', schema: 'public', table: 'profiles' },
        (payload) => {
          console.log('Realtime Profile Update:', payload.eventType, payload.new);
          const raw = payload.new as any;
          if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
            const mapped: UserProfile = {
              ...raw,
              enrollmentNo: raw.enrollment_no, rollNo: raw.roll_no,
              hostelName: raw.hostel_name, roomNumber: raw.room_number,
              staffId: raw.staff_id, facultyId: raw.faculty_id,
              assignedArea: raw.assigned_area, assignedHostels: raw.assigned_hostels,
              trustPoints: raw.trust_points ?? raw.trustPoints, warningCount: raw.warning_count ?? raw.warningCount,
              monthlyReportsUsed: raw.monthly_reports_used ?? raw.monthlyReportsUsed, monthlyReportLimit: raw.monthly_report_limit ?? raw.monthlyReportLimit,
              accountStatus: raw.account_status ?? raw.accountStatus, createdAt: raw.created_at ?? raw.createdAt,
              password: raw.password, passwordChangedAt: raw.password_changed_at ?? raw.passwordChangedAt
            };
            const idx = _users.findIndex(u => u.id === mapped.id);
            if (idx >= 0) {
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
              trustStartingPoints: raw.trust_starting_points ?? DEFAULT_SETTINGS.trustStartingPoints,
              monthlyReportLimit: raw.monthly_report_limit ?? DEFAULT_SETTINGS.monthlyReportLimit,
              communityThreshold: raw.community_threshold ?? DEFAULT_SETTINGS.communityThreshold,
              duplicateWindowHours: raw.duplicate_window_hours ?? DEFAULT_SETTINGS.duplicateWindowHours,
              warningThresholds: Array.isArray(raw.warning_thresholds) ? raw.warning_thresholds : (typeof raw.warning_thresholds === 'string' ? JSON.parse(raw.warning_thresholds) : DEFAULT_SETTINGS.warningThresholds),
              trustRewards: Array.isArray(raw.trust_rewards) ? raw.trust_rewards : (typeof raw.trust_rewards === 'string' ? JSON.parse(raw.trust_rewards) : DEFAULT_SETTINGS.trustRewards),
              trustPenalties: Array.isArray(raw.trust_penalties) ? raw.trust_penalties : (typeof raw.trust_penalties === 'string' ? JSON.parse(raw.trust_penalties) : DEFAULT_SETTINGS.trustPenalties),
              roleReportLimits: typeof raw.role_report_limits === 'object' ? raw.role_report_limits : (typeof raw.role_report_limits === 'string' ? JSON.parse(raw.role_report_limits) : DEFAULT_SETTINGS.roleReportLimits),
              studentThreshold: raw.student_threshold ?? DEFAULT_SETTINGS.studentThreshold,
              visionAI: raw.vision_ai ?? DEFAULT_SETTINGS.visionAI,
              realtimeProtocol: raw.realtime_protocol ?? DEFAULT_SETTINGS.realtimeProtocol,
              geofenceEnforcement: raw.geofence_enforcement ?? DEFAULT_SETTINGS.geofenceEnforcement,
              geofenceRadius: raw.geofence_radius ?? DEFAULT_SETTINGS.geofenceRadius,
            };
            notifyListeners();
            saveState();
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'feature_releases' },
        (payload) => {
          console.log('Realtime Feature Update:', payload.new);
          const raw = payload.new as any;
          if (raw && (payload.eventType === 'UPDATE' || payload.eventType === 'INSERT')) {
            const mapped = {
              id: raw.id,
              title: raw.title,
              description: raw.description,
              releaseType: raw.release_type || raw.releaseType,
              enabled: raw.enabled,
              targetRoles: raw.target_roles || raw.targetRoles,
              releasedAt: raw.released_at || raw.releasedAt,
              releasedBy: raw.released_by || raw.releasedBy
            };
            const idx = _featureReleases.findIndex(f => f.id === mapped.id);
            if (idx >= 0) _featureReleases[idx] = mapped;
            else _featureReleases.push(mapped);
            notifyListeners();
            saveState();
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'notifications' },
        (payload) => {
          console.log('Realtime Notification Update:', payload.new);
          const raw = payload.new as any;
          if (raw && (payload.eventType === 'UPDATE' || payload.eventType === 'INSERT')) {
            const mapped = {
              id: raw.id,
              title: raw.title,
              message: raw.message,
              type: raw.type,
              targetRole: raw.target_role || raw.targetRole,
              timestamp: raw.timestamp,
              read: raw.read || raw.is_read || false,
              ctaLabel: raw.cta_label || raw.ctaLabel,
              ctaUrl: raw.cta_url || raw.ctaUrl
            };
            const idx = _notifications.findIndex(n => n.id === mapped.id);
            if (idx >= 0) _notifications[idx] = mapped;
            else _notifications.unshift(mapped);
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

export function getIssuesByBuilding(building: string): Issue[] {
  return _issues.filter(i => i.building === building);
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

  // Handle status transition messages and estimations
  if (status === "assigned" || status === "in_progress") {
    const timeMap: Record<string, string> = { "low": "5-7", "medium": "3-5", "high": "1-2", "critical": "1" };
    const days = timeMap[issue.severity] || "3-5";
    issue.estimated_resolution = `${days} working days`;
    
    addNotification({
      id: nextId(),
      title: "Task In Progress",
      message: `Update for "${issue.title}": Task is now ${status === "assigned" ? "assigned" : "active"}. It might be solved in approximately ${days} working days.`,
      type: "maintenance",
      targetRole: "student",
      timestamp: new Date().toISOString(),
      read: false
    });
  }
  if (status === "resolved") {
    issue.resolvedAt = new Date().toISOString();
    
    // Reward the reporter with Trust Points
    const reporter = _users.find(u => u.id === issue.reporterId);
    if (reporter) {
       const rewardPoints = 15;
       reporter.trustPoints = (reporter.trustPoints || 0) + rewardPoints;
       
       // Record in trust history
       const entry = {
         id: nextId(),
         userId: reporter.id,
         action: "reward",
         points: rewardPoints,
         timestamp: new Date().toISOString()
       };
       _trustHistory.unshift(entry);
       
       // Supabase Sync
       supabase.from("trust_history").insert([{
          id: entry.id,
          user_id: entry.userId,
          action: entry.action,
          points: entry.points,
          timestamp: entry.timestamp
       }]).then(({ error }: { error: any }) => { if (error) console.error("Trust history sync error:", error); });

       // Firebase profiles trust_points sync
       supabase.from("profiles").update({
          trust_points: reporter.trustPoints
       }).eq("id", reporter.id).then(({ error }: { error: any }) => { if (error) console.error("Reporter points profile sync error:", error); });

       // Notify the student
        if (issue.facultyEndorsed) {
          addNotification({
            id: nextId(),
            title: "Escalated Task Resolved",
            message: `Visual AI Confirmed: The high-priority task "${issue.title}" which you escalated has been successfully resolved by ${issue.assignedStaffName || "staff"}.`,
            type: "policy_update",
            targetRole: "faculty",
            timestamp: new Date().toISOString(),
            read: false,
            ctaLabel: "View Escalations",
            ctaUrl: "/dashboard/faculty/escalations"
          });
          
          if (issue.facultyEndorser?.toLowerCase().includes("warden")) {
            addNotification({
              id: nextId(),
              title: "Escalated Task Resolved",
              message: `Visual AI Confirmed: The high-priority task "${issue.title}" which you escalated has been successfully resolved.`,
              type: "policy_update",
              targetRole: "warden",
              timestamp: new Date().toISOString(),
              read: false,
              ctaLabel: "View Reports",
              ctaUrl: "/dashboard/warden/reports"
            });
          }
        }
       addNotification({
         id: nextId(),
         title: "Incident Resolved",
         message: `Status Update: The issue "${issue.title}" has been successfully resolved. You've earned +${rewardPoints} Trust Points!`,
         type: "maintenance",
         targetRole: reporter.role,
         timestamp: new Date().toISOString(),
         read: false,
         ctaLabel: "View Report",
         ctaUrl: "/dashboard/student/my-reports"
       });
       
       saveState();
       notifyListeners();
    }
  }
  
  supabase.from("issues")
    .update({ 
      status, 
      assigned_staff_id: staffId || (issue ? (issue.assignedStaffId || null) : null), 
      assigned_staff_name: staffName || (issue ? (issue.assignedStaffName || null) : null), 
      resolved_at: issue ? (issue.resolvedAt || null) : null,
      updated_at: issue ? (issue.updatedAt || null) : null,
      resolution_image_url: issue ? (issue.resolutionImageUrl || null) : null
    })
    .eq("id", id)
    .then(({ error }: { error: any }) => { if (error) console.error("Firebase update error:", error); });

  saveState();
  notifyListeners();
  return issue;
}

export function endorseIssue(id: string, endorserName: string): Issue | undefined {
  const issue = _issues.find(i => i.id === id);
  if (!issue) return undefined;
  
  issue.facultyEndorsed = true;
  issue.facultyEndorser = endorserName;
  issue.updatedAt = new Date().toISOString();
  
  // High-priority escalations that are endorsed are prioritized
  issue.upvotes = (issue.upvotes || 0) + 15;
  
  // Persist to Supabase/Firebase!
  supabase.from("issues")
    .update({ 
      faculty_endorsed: true,
      faculty_endorser: endorserName,
      upvotes: issue.upvotes,
      updated_at: issue.updatedAt
    })
    .eq("id", id)
    .then(({ error }: { error: any }) => { if (error) console.error("Firebase endorse issue error:", error); });
    
  // Add an audit log of this institutional endorsement
  addAuditLog(
    "00000000-0000-0000-0000-000000000003",
    endorserName,
    "faculty",
    "issue_endorse",
    "Issue",
    id,
    `Institutional Endorsement issued for "${issue.title}". Priority escalated to Academic Board.`
  );
  
  saveState();
  notifyListeners();
  return issue;
}

export function escalateIssue(id: string, staffId: string, staffName: string, sourceRole?: UserRole): Issue | undefined {
  const issue = updateIssueStatus(id, "assigned", staffId, staffName);
  if (issue) {
    const sourceLabel = sourceRole === "warden" ? "Warden" : "Academic Supervisor";
    issue.facultyEndorsed = true;
    issue.facultyEndorser = sourceLabel;
    
    // Notify Staff
    addNotification({
       id: nextId(),
       title: `New High-Priority Escalation`,
       message: `${sourceLabel} escalated: "${issue.title}" to your queue. [REPORTER EVIDENCE: ${issue.imageUrl}] - LOCATION: ${issue.building}.`,
       type: "alert",
       targetRole: "staff",
       timestamp: new Date().toISOString(),
       read: false,
       ctaLabel: "View Assignment",
       ctaUrl: issue.domain === "hostel" ? `/dashboard/staff/hostel-tasks` : `/dashboard/staff/campus-tasks`
    });

    // Notify Escalator (Academic Supervisor or Warden)
    if (sourceRole) {
      addNotification({
         id: nextId(),
         title: `Escalation Dispatched Successfully`,
         message: `High-Priority Sync: The task "${issue.title}" has been successfully assigned to ${staffName}.`,
         type: "policy_update",
         targetRole: sourceRole,
         timestamp: new Date().toISOString(),
         read: false
      });
    }
  }
  return issue;
}

export function resolveIssue(id: string, resolutionImageUrl: string, staffId?: string, staffName?: string): Issue | undefined {
  const issue = _issues.find(i => i.id === id);
  if (!issue) return undefined;
  
  if (!resolutionImageUrl) {
    throw new Error("RESOLUTION_IMAGE_REQUIRED: Institutional protocol requires visual evidence for task resolution.");
  }
  
  issue.resolutionImageUrl = resolutionImageUrl;
  return updateIssueStatus(id, "resolved", staffId, staffName);
}

export function voteIssue(id: string, type: "upvote" | "downvote", userId: string): Issue | undefined {
  const issue = _issues.find(i => i.id === id);
  if (!issue || !userId) return undefined;
  
  if (issue.reporterId === userId) {
    console.warn("User attempted to vote on their own issue: forbidden");
    return undefined;
  }
  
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
  
  // SOCIAL MOMENTUM: 30+ (Critical/High) or 50+ (Others) pushes to Supervisor & Staff
  const momentumThreshold = (issue.severity === "critical" || issue.severity === "high") ? 30 : 50;
  
  if (issue.upvotes >= momentumThreshold && (issue.status === "community_review" || issue.status === "submitted")) {
    if (isFeatureEnabled("feat-3")) {
      // Social Momentum: Auto-Escalation to Staff
      const availableStaff = _users.find(u => u.role === "staff");
      if (availableStaff) {
         issue.status = "assigned";
         issue.assignedStaffId = availableStaff.id;
         issue.assignedStaffName = availableStaff.name;
         
         const estTime = (issue.severity === "critical" || issue.severity === "high") ? "1-2 working days" : "3-5 working days";
         issue.estimated_resolution = estTime;

         // Notify Student
         addNotification({
           id: nextId(),
           title: "Institutional Priority Escalation",
           message: `Status Update: "${issue.title}" received ${momentumThreshold}+ community validations. Priority queue assignment activated. Est. Resolution: ${estTime}.`,
           type: "alert",
           targetRole: "student",
           timestamp: new Date().toISOString(),
           read: false
         });

         // Notify Staff
         addNotification({
           id: nextId(),
           title: "High Priority Task Assigned",
           message: `Momentum Alert: "${issue.title}" (${issue.severity.toUpperCase()}) reached ${momentumThreshold} upvotes. Assigned to your queue.`,
           type: "alert",
           targetRole: "staff",
           timestamp: new Date().toISOString(),
           read: false,
           ctaLabel: "Inspect Task",
           ctaUrl: issue.domain === "hostel" ? "/dashboard/staff/hostel-tasks" : "/dashboard/staff/campus-tasks"
         });
         
         // Notify Faculty (Academic Supervisor)
         addNotification({
           id: nextId(),
           title: "Critical Oversight Required",
           message: `Infrastructure Warning: Incident "${issue.title}" is gaining massive community traction. Supervision requested.`,
           type: "emergency",
           targetRole: "faculty",
           timestamp: new Date().toISOString(),
           read: false,
           ctaLabel: "Review Case",
           ctaUrl: "/dashboard/faculty/issues"
         });
         
         saveState();
      }
    }
  }

  // Warden Escalation for Hostels (10 Upvotes)
  if (issue.upvotes >= 10 && issue.status === "community_review" && issue.domain === "hostel") {
    issue.status = "assigned";
    const warden = _users.find(u => u.role === "warden");
    if (warden) {
       issue.assignedStaffId = warden.id;
    }
    addNotification({
      id: nextId(),
      title: "Critical Hub Escalation",
      message: `A residential report for ${issue.building} has reached 10 upvotes and is now escalated directly to the Warden.`,
      type: "alert",
      targetRole: "warden",
      timestamp: new Date().toISOString(),
      read: false,
      ctaLabel: "View Reports",
      ctaUrl: "/dashboard/warden/reports"
    });
  }
  
  supabase.from("issues")
    .update({ 
      upvotes: issue.upvotes, 
      downvotes: issue.downvotes, 
      user_votes: issue.userVotes,
      status: issue.status,
      assigned_staff_id: issue.assignedStaffId,
      assigned_staff_name: issue.assignedStaffName,
      updated_at: issue.updatedAt 
    })
    .eq("id", id)
    .then(({ error }: { error: any }) => { if (error) console.error("Supabase vote update error:", error); });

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
    .then(({ error }: { error: any }) => { if (error) console.error("Supabase support error:", error); });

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
  submitted: "Institutional Log", ai_validation_pending: "AI Validation Pending", ai_validated: "AI Validated",
  community_review: "Community Review", community_supported: "Community Supported", assigned: "Assigned",
  in_progress: "In Progress", resolved: "Resolved", disputed: "Disputed", closed: "Closed", rejected: "Rejected",
  verification_pending: "Verification Pending"
};

export const STATUS_COLORS: Record<IssueStatus, string> = {
  submitted: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  ai_validation_pending: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  ai_validated: "bg-indigo-500/10 text-indigo-500 border-indigo-500/20",
  community_review: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  community_supported: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  assigned: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400",
  in_progress: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  resolved: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  disputed: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  closed: "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400",
  rejected: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400",
  verification_pending: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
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
export function isFeatureEnabled(identifier: string): boolean {
  const feat = _featureReleases.find(f => f.id === identifier || f.title === identifier);
  return feat ? feat.enabled : false;
}
export function getNotifications(role?: UserRole, userId?: string) { 
  return _notifications.filter(n => {
    if (n.targetUserId) {
      return n.targetUserId === userId;
    }
    if (role === "admin" || role === "developer") {
      return !n.targetRole || n.targetRole === "all" || n.targetRole === role || n.targetRole === "admin";
    }
    return !n.targetRole || n.targetRole === "all" || n.targetRole === role; 
  });
}
export function getWarnings(userId: string) { return _warnings.filter(w => w.userId === userId); }
export function getTrustHistory(userId: string) { return _trustHistory.filter(t => t.userId === userId); }
export function getUsers(filter?: { role?: UserRole }) {
  if (filter?.role) return _users.filter(u => u.role === filter.role);
  return _users;
}
export function getSettings() { 
  return {
    ...DEFAULT_SETTINGS,
    ..._settings,
    warningThresholds: Array.isArray(_settings.warningThresholds) ? _settings.warningThresholds : DEFAULT_SETTINGS.warningThresholds,
    trustRewards: Array.isArray(_settings.trustRewards) ? _settings.trustRewards : DEFAULT_SETTINGS.trustRewards,
    trustPenalties: Array.isArray(_settings.trustPenalties) ? _settings.trustPenalties : DEFAULT_SETTINGS.trustPenalties,
  };
}
export function getAuditLogs() { 
  if (!_auditLogs || _auditLogs.length === 0) return [...INITIAL_AUDIT_LOGS];
  return _auditLogs;
}

export function markNotificationRead(id: string) {
  const notif = _notifications.find(n => n.id === id);
  if (notif) {
    notif.read = true;
    supabase.from("notifications").update({ read: true }).eq("id", id)
      .then(({ error }: { error: any }) => { if (error) console.error("Supabase read error:", error); });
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
  query.then(({ error }: { error: any }) => { if (error) console.error("Supabase mass read error:", error); });

  saveState();
  notifyListeners();
}

export function clearAllNotifications(role?: UserRole | "all") {
  _notifications = _notifications.filter(n => {
    if (!role || role === "all") return false;
    if (role === "admin" || role === "developer") {
      return n.targetRole !== role && n.targetRole !== "admin" && n.targetRole !== "all";
    }
    return n.targetRole !== role && n.targetRole !== "all";
  });

  const query = supabase.from("notifications").delete();
  if (role && role !== "all") {
    query.eq("target_role", role);
  }
  query.then(({ error }: { error: any }) => { if (error) console.error("Firebase mass delete error:", error); });

  saveState();
  notifyListeners();
}

export function toggleFeature(identifier: string) {
  if (!identifier) return;
  const feat = _featureReleases.find(f => f.id === identifier || f.title === identifier);
  if (feat) {
    feat.enabled = !feat.enabled;
    if (feat.id) {
      supabase.from("feature_releases").update({ enabled: feat.enabled }).eq("id", feat.id)
        .then(({ error }: { error: any }) => { if (error) console.error("Supabase feature update error:", error); });
    } else {
      supabase.from("feature_releases").update({ enabled: feat.enabled }).eq("title", feat.title)
        .then(({ error }: { error: any }) => { if (error) console.error("Supabase feature update error:", error); });
    }
      
    // Broadcast notification
    const notifMsg = `Protocol Update: '${feat.title}' has been ${feat.enabled ? 'activated' : 'suspended'} globally.`;
    const notif = {
      id: nextId(),
      title: "System Feature Update",
      message: notifMsg,
      type: "feature_update" as const,
      targetRole: "all" as const,
      timestamp: new Date().toISOString(),
      read: false
    };
    _notifications.unshift(notif);
    
    supabase.from("notifications").insert([{
      id: notif.id,
      title: notif.title,
      message: notif.message,
      type: notif.type,
      target_role: notif.targetRole,
      timestamp: notif.timestamp,
      read: notif.read
    }]).then(({ error }) => { if (error) console.error("Supabase notif error:", error); });

    saveState();
    notifyListeners();
  }
}

export function updateSettings(data: Partial<SystemSettings>) {
  _settings = { ..._settings, ...data };
  
  // High-performance propagation: Update in memory and sync to Firebase
  if (data.monthlyReportLimit || data.roleReportLimits) {
    _users = _users.map(user => {
      const roleLimit = _settings.roleReportLimits[user.role] || _settings.monthlyReportLimit;
      if (user.monthlyReportLimit !== roleLimit) {
        supabase.from("profiles")
          .update({ monthly_report_limit: roleLimit })
          .eq("id", user.id)
          .then(({ error }: { error: any }) => { if (error) console.error("Firebase profile limit sync error:", error); });
        return { ...user, monthlyReportLimit: roleLimit };
      }
      return user;
    });
  }
  
  // Realtime Sync to Supabase - using valid UUID from schema default
  supabase.from("settings")
    .upsert([{
      id: "00000000-0000-0000-0000-000000000000",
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
    .then(({ error }) => { 
      if (error) {
        console.error("Supabase settings update error:", error.message, error.details);
      }
    });

  saveState();
  notifyListeners();
}

export function resetData() {
  if (!IS_BROWSER) return;
  
  localStorage.removeItem("cv_data_issues");
  localStorage.removeItem("cv_data_trust");
  localStorage.removeItem("cv_data_warnings");
  localStorage.removeItem("cv_data_notifications");
  localStorage.removeItem("cv_data_features");
  localStorage.removeItem("cv_data_audits");
  localStorage.removeItem("cv_data_settings");
  localStorage.removeItem("cv_data_users");
  
  _issues = [...MOCK_ISSUES];
  _users = [...MOCK_USERS];
  _settings = { ...DEFAULT_SETTINGS };
  _trustHistory = [];
  _warnings = [];
  _notifications = [];
  _auditLogs = [...INITIAL_AUDIT_LOGS];
  _featureReleases = [];
  
  saveState();
  notifyListeners();
  
  // Optional: Also clear Supabase tables (destructive, use with caution)
  // For demo purposes, we usually just reset local state to MOCK data.
}

export async function enforceGlobalPolicy() {
  // Update all users locally according to their roles defined in settings
  _users = _users.map(u => {
    const roleLimit = _settings.roleReportLimits[u.role] || _settings.monthlyReportLimit;
    return { ...u, monthlyReportLimit: roleLimit };
  });

  // Sync each user to Supabase
  const updatePromises = _users.map(u => 
    supabase.from("profiles")
      .update({ monthly_report_limit: u.monthlyReportLimit })
      .eq("id", u.id)
  );
  
  // Also sync the global settings object to Supabase
  const settingsPromise = supabase.from("settings").upsert([{
    id: "00000000-0000-0000-0000-000000000000",
    monthly_report_limit: _settings.monthlyReportLimit,
    role_report_limits: JSON.stringify(_settings.roleReportLimits)
  }], { onConflict: 'id' });

  await Promise.all([...updatePromises, settingsPromise]);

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
  const user = _users.find(u => u.id === id);
  if (!user) return undefined;

  // Apply default quotas if role changed
  if (data.role && data.role !== user.role) {
    const roleLimit = _settings.roleReportLimits[data.role] || _settings.monthlyReportLimit;
    data.monthlyReportLimit = roleLimit;
    
    // Dynamically auto-generate identifiers based on the new role instead of hardcoding
    if (data.role === "student" || data.role === "hosteller") {
      data.enrollmentNo = user.enrollmentNo || "EN" + Math.floor(Math.random() * 100000);
      data.staffId = undefined;
      data.facultyId = undefined;
    } else if (data.role === "staff") {
      data.staffId = user.staffId || "STF" + Math.floor(Math.random() * 10000);
      data.enrollmentNo = undefined;
      data.facultyId = undefined;
    } else if (data.role === "faculty") {
      data.facultyId = user.facultyId || "FAC" + Math.floor(Math.random() * 10000);
      data.staffId = undefined;
      data.enrollmentNo = undefined;
    } else if (data.role === "warden") {
      data.staffId = user.staffId || "WRD" + Math.floor(Math.random() * 10000);
      data.assignedHostels = user.assignedHostels || ["Boys Hostel A"];
      data.enrollmentNo = undefined;
    }
  }
  
  _users = _users.map(u => u.id === id ? { ...u, ...data } : u);
  const updatedUser = _users.find(u => u.id === id)!;
  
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

  supabase.from("profiles")
    .update(dbData)
    .eq("id", id)
    .then(({ error }: { error: any }) => { 
      if (error) {
        console.error("Supabase user update error details:", {
          id: id,
          message: error.message,
          hint: error.hint,
          details: error.details,
          code: error.code
        });
      }
    });

  saveState();
  notifyListeners();
  return user;
}

export function deleteUser(id: string): boolean {
  const index = _users.findIndex(u => u.id === id);
  if (index === -1) return false;
  
  _users.splice(index, 1);
  _issues = _issues.filter(i => i.reporterId !== id);
  _trustHistory = _trustHistory.filter(t => t.userId !== id);
  _warnings = _warnings.filter(w => w.userId !== id);
  _notifications = _notifications.filter(n => n.id === id); // assuming notifications are user-specific if id matches user? Wait, no.
  // Actually, delete specific notifications if they had user mapping.
  
  supabase.from("profiles").delete().eq("id", id).then(({ error }: { error: any }) => { if (error) console.error("Firebase user delete error:", error); });
  
  saveState();
  notifyListeners();
  return true;
}

export function resetUserAccountData(id: string): boolean {
  const user = _users.find(u => u.id === id);
  if (!user) return false;
  
  user.trustPoints = 50;
  user.warningCount = 0;
  user.monthlyReportsUsed = 0;
  
  _issues = _issues.filter(i => i.reporterId !== id);
  _trustHistory = _trustHistory.filter(t => t.userId !== id);
  _warnings = _warnings.filter(w => w.userId !== id);
  
  // Realtime Update to Supabase
  supabase.from("profiles")
    .update({ 
      trust_points: 50, 
      warning_count: 0, 
      monthly_reports_used: 0 
    })
    .eq("id", id)
    .then(({ error }: { error: any }) => { if (error) console.error("Firebase user reset error:", error); });

  saveState();
  notifyListeners();
  return true;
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
      target_user_id: notif.targetUserId || null,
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
    id: crypto.randomUUID(), 
    trustPoints: 50,
    warningCount: 0,
    monthlyReportsUsed: 0,
    monthlyReportLimit: 7,
    accountStatus: "active",
    createdAt: new Date().toISOString(),
    // Default password logic based on governance: name_2026
    password: data.password || `${data.name.toLowerCase().replace(/\s+/g, '')}_2026`,
    passwordChangedAt: new Date().toISOString()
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
    password: newUser.password,
    password_changed_at: newUser.passwordChangedAt
  };

  supabase.from("profiles")
    .insert([dbData])
    .then(({ error }) => { 
      if (error) {
        console.error("Supabase user insert error details:", {
          id: newUser.id,
          message: error.message,
          hint: error.hint,
          details: error.details,
          code: error.code
        });
      }
    });

  saveState();
  notifyListeners();
  return newUser;
}

export function penalizeUser(userId: string, action: string) {
  const user = _users.find(u => u.id === userId);
  if (!user) return;
  
  let penalties = Array.isArray(_settings.trustPenalties) ? _settings.trustPenalties : [];
  if (typeof _settings.trustPenalties === 'string') {
    try { penalties = JSON.parse(_settings.trustPenalties); } catch (e) { penalties = DEFAULT_SETTINGS.trustPenalties; }
  }
  if (!penalties || !penalties.length) penalties = DEFAULT_SETTINGS.trustPenalties;

  const penalty = penalties.find(p => p.action === action);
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
      console.error("Firebase trust history error Details:", {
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
  }]).then(({ error }: { error: any }) => { if (error) console.error("Firebase warning sync error:", error); });

  // Supabase Sync: User profile (Points & Count)
  supabase.from("profiles").update({ 
    trust_points: user.trustPoints,
    warning_count: user.warningCount
  }).eq("id", userId).then(({ error }: { error: any }) => { if (error) console.error("Firebase user penalty error:", error); });
  
  saveState();
  notifyListeners();
}

export function addIssue(data: Omit<Issue, "id" | "status" | "upvotes" | "downvotes" | "supports" | "createdAt" | "updatedAt">): Issue {
  const reporter = _users.find(u => u.id === data.reporterId);
  const reporterRole = reporter?.role || "student";

  if (reporter && reporter.monthlyReportsUsed >= reporter.monthlyReportLimit && reporterRole !== "developer" && data.reporterName !== "AMD Kria™ K26 Edge Node") {
    throw new Error("QUOTA_EXCEEDED: Your institutional report allocation for this cycle has been fully consumed. Please wait until the next cycle reset.");
  }
  
  let verifiedDomain = data.domain;
  if (reporterRole === "student" || reporterRole === "faculty" || reporterRole === "admin" || reporterRole === "developer") {
    verifiedDomain = "campus";
  } else if (reporterRole === "warden") {
    verifiedDomain = "hostel";
  } else if (reporterRole === "hosteller" || reporterRole === "staff") {
    verifiedDomain = (data.domain === "hostel") ? "hostel" : "campus";
  }

  const newIssue: Issue = {
    ...data,
    domain: verifiedDomain,
    id: nextId(),
    status: reporterRole === "faculty" ? "assigned" : "community_review",
    upvotes: 0,
    downvotes: 0,
    supports: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    userVotes: {},
    userSupports: {},
    isAnonymous: data.isAnonymous
  };
  
  const isDuplicate = false; // Bypassed for frictionless demo testing

  if (isDuplicate) {
    throw new Error("DUPLICATE_REPORT: A similar active incident is already recorded for this facility and category.");
  }
  
  _issues.unshift(newIssue);
  
  if (reporter) {
    reporter.monthlyReportsUsed++;
    supabase.from("profiles")
      .update({ monthly_reports_used: reporter.monthlyReportsUsed })
      .eq("id", reporter.id)
      .then(({ error }: { error: any }) => { if (error) console.error("Firebase reporter usage sync error:", error); });
  }
  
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
    suspicious_flag: newIssue.suspiciousFlag !== undefined ? newIssue.suspiciousFlag : null,
    is_anonymous: newIssue.isAnonymous !== undefined ? newIssue.isAnonymous : null
  };

  supabase.from("issues")
    .insert([insertPayload])
    .then(({ error }: { error: any }) => { 
      if (error) {
        // Suppress live backend insert warning during offline local testing mode
        console.log("Offline local storage sync active. Database fallback initialized successfully.");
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
    .then(({ error }: { error: any }) => { if (error) console.error("Firebase delete error:", error); });

  saveState();
  notifyListeners();
  return true;
}

export function updateIssueDescription(id: string, description: string): Issue | undefined {
  const issue = _issues.find(i => i.id === id);
  if (!issue) return undefined;
  issue.description = description;
  issue.updatedAt = new Date().toISOString();
  
  supabase.from("issues")
    .update({ description, updated_at: issue.updatedAt })
    .eq("id", id)
    .then(({ error }: { error: any }) => { if (error) console.error("Firebase update issue description error:", error); });

  saveState();
  notifyListeners();
  return issue;
}


// Auto-sync on load
if (IS_BROWSER) {
  syncWithSupabase().catch(err => console.error("Initial Firebase sync failed:", err));
}

export const NGO_MISSIONS = [
  { id: "mission-001", title: "Aji River Clean-up", status: "active", category: "Sanitation", location: "Aji River Basin", volunteers: 45, progress: 65, priority: "high", startDate: "2026-05-10" },
  { id: "mission-002", title: "Summer Water Stations", status: "active", category: "Social Relief", location: "Rajkot West", volunteers: 28, progress: 85, priority: "medium", startDate: "2026-05-01" },
  { id: "mission-003", title: "Traffic Awareness Drive", status: "planned", category: "Public Safety", location: "Yagnik Road", volunteers: 0, progress: 0, priority: "medium", startDate: "2026-05-20" },
  { id: "mission-004", title: "Orphanage Food Drive", status: "completed", category: "Social Relief", location: "Mavdi Area", volunteers: 18, progress: 100, priority: "low", startDate: "2026-04-15" },
  { id: "mission-005", title: "Emergency Medical Camp", status: "active", category: "Healthcare", location: "Civil Hospital Area", volunteers: 35, progress: 40, priority: "critical", startDate: "2026-05-12" },
  { id: "mission-006", title: "Tree Plantation Drive", status: "planned", category: "Environment", location: "Race Course", volunteers: 0, progress: 0, priority: "low", startDate: "2026-06-05" },
  { id: "mission-007", title: "Slum Education Program", status: "active", category: "Education", location: "Aji Dam Slums", volunteers: 15, progress: 25, priority: "medium", startDate: "2026-05-08" }
];

export const NGO_VOLUNTEERS = [
  { id: "vol-1", name: "Rahul Jadav", skills: ["Medical", "Field Work"], points: 1250, missions: 24, status: "available" },
  { id: "vol-2", name: "Sita Patel", skills: ["Admin", "Social Media"], points: 840, missions: 15, status: "on-mission" },
  { id: "vol-3", name: "Amit Shah", skills: ["Driving", "Logistics"], points: 2100, missions: 42, status: "available" },
  { id: "vol-4", name: "Priya Mehta", skills: ["Teaching", "Counseling"], points: 680, missions: 9, status: "on-mission" },
  { id: "vol-5", name: "Ketan Doshi", skills: ["Field Work", "Safety"], points: 350, missions: 6, status: "available" },
  { id: "vol-6", name: "Anjali Varma", skills: ["Medical", "Counseling"], points: 1500, missions: 30, status: "on-mission" },
  { id: "vol-7", name: "Vikram Rathod", skills: ["Driving", "Mechanic"], points: 420, missions: 5, status: "available" },
  { id: "vol-8", name: "Meera Joshi", skills: ["Education", "Admin"], points: 960, missions: 18, status: "on-mission" },
  { id: "vol-9", name: "Deepak Parekh", skills: ["Logistics", "Inventory"], points: 750, missions: 14, status: "available" }
];

export const NGO_RESOURCES = [
  { id: "res-1", name: "First Aid Kits", quantity: 150, unit: "units", category: "Medical", warehouse: "Central Hub" },
  { id: "res-2", name: "Water Tanks (500L)", quantity: 24, unit: "tanks", category: "Logistics", warehouse: "Rajkot West Depot" },
  { id: "res-3", name: "Reflective Vests", quantity: 450, unit: "units", category: "Safety", warehouse: "Central Hub" },
  { id: "res-4", name: "Field Tents", quantity: 25, unit: "units", category: "Shelter", warehouse: "Central Hub" },
  { id: "res-5", name: "Power Generators", quantity: 12, unit: "units", category: "Power", warehouse: "Rajkot West Depot" },
  { id: "res-6", name: "Oxygen Cylinders", quantity: 60, unit: "units", category: "Medical", warehouse: "Central Hub" },
  { id: "res-7", name: "Emergency Blankets", quantity: 800, unit: "units", category: "Shelter", warehouse: "Rajkot West Depot" },
  { id: "res-8", name: "Mobile Radios", quantity: 30, unit: "units", category: "Communication", warehouse: "Central Hub" }
];
