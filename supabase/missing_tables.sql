-- ==========================================
-- Missing tables for CampusVoice
-- ==========================================

-- 1. Feature Releases
CREATE TABLE IF NOT EXISTS public.feature_releases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  release_type TEXT NOT NULL CHECK (release_type IN ('system', 'campus')),
  enabled BOOLEAN NOT NULL DEFAULT true,
  target_roles user_role[] DEFAULT '{}',
  released_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  released_by TEXT NOT NULL
);

-- 2. Audit Logs
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id),
  actor_name TEXT NOT NULL,
  actor_role user_role NOT NULL,
  action TEXT NOT NULL,
  target_entity TEXT NOT NULL,
  target_id TEXT NOT NULL,
  details TEXT,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Settings (now with role_report_limits)
CREATE TABLE IF NOT EXISTS public.settings (
  id UUID PRIMARY KEY DEFAULT '00000000-0000-0000-0000-000000000000',
  trust_starting_points INTEGER NOT NULL DEFAULT 50,
  monthly_report_limit INTEGER NOT NULL DEFAULT 7,
  community_threshold INTEGER NOT NULL DEFAULT 5,
  duplicate_window_hours INTEGER NOT NULL DEFAULT 72,
  warning_thresholds JSONB,
  trust_rewards JSONB,
  trust_penalties JSONB,
  realtime_protocol BOOLEAN DEFAULT true,
  vision_ai BOOLEAN DEFAULT true,
  geofence_enforcement BOOLEAN DEFAULT false,
  production_debugging BOOLEAN DEFAULT false,
  realtime_socket BOOLEAN DEFAULT true,
  protocol_hardening BOOLEAN DEFAULT true,
  geofence_radius INTEGER DEFAULT 450,
  role_report_limits JSONB DEFAULT '{"student": 7, "hosteler": 7, "faculty": 99, "staff": 99, "warden": 99, "admin": 99, "developer": 99}',
  student_threshold INTEGER DEFAULT 20,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Fix issues table mismatches (Adding missing application-side columns)
ALTER TABLE public.issues ADD COLUMN IF NOT EXISTS reporter_name TEXT;
ALTER TABLE public.issues ADD COLUMN IF NOT EXISTS reporter_role TEXT;
ALTER TABLE public.issues ADD COLUMN IF NOT EXISTS assigned_staff_name TEXT;
ALTER TABLE public.issues ADD COLUMN IF NOT EXISTS user_votes JSONB DEFAULT '{}';
ALTER TABLE public.issues ADD COLUMN IF NOT EXISTS user_supports JSONB DEFAULT '{}';
ALTER TABLE public.issues ADD COLUMN IF NOT EXISTS image_description_match_confidence NUMERIC;

-- 5. Fix settings table mismatches
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS geofence_enforcement BOOLEAN DEFAULT false;
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS production_debugging BOOLEAN DEFAULT false;
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS realtime_socket BOOLEAN DEFAULT true;
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS protocol_hardening BOOLEAN DEFAULT true;
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS geofence_radius INTEGER DEFAULT 450;
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS student_threshold INTEGER DEFAULT 20;
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS role_report_limits JSONB DEFAULT '{"student": 7, "hosteler": 7, "faculty": 99, "staff": 99, "warden": 99, "admin": 99, "developer": 99}';

-- 6. Create 'users' view if code expects 'users' table but schema has 'profiles'
DROP VIEW IF EXISTS public.users CASCADE;
DROP TABLE IF EXISTS public.users CASCADE;
CREATE OR REPLACE VIEW public.users AS SELECT * FROM public.profiles;

-- 6. Disable RLS on ALL tables to support Demo Identity (which bypasses Supabase Auth)
ALTER TABLE IF EXISTS public.profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.issues DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.issue_votes DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.trust_history DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.notifications DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.feature_releases DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.audit_logs DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.settings DISABLE ROW LEVEL SECURITY;

-- 7. Ensure at least one settings row exists
INSERT INTO public.settings (id) VALUES ('00000000-0000-0000-0000-000000000000') ON CONFLICT (id) DO NOTHING;
