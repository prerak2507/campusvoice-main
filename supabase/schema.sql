-- ==========================================
-- CampusVoice Core Schema (PostgreSQL/Supabase)
-- ==========================================

-- 1. Custom Types
CREATE TYPE user_role AS ENUM ('student', 'hosteller', 'faculty', 'staff', 'warden', 'admin', 'developer');
CREATE TYPE issue_domain AS ENUM ('campus', 'hostel');
CREATE TYPE issue_severity AS ENUM ('low', 'medium', 'high', 'critical');
CREATE TYPE issue_status AS ENUM (
  'submitted', 'ai_validation_pending', 'ai_validated', 
  'community_review', 'community_supported', 'assigned', 
  'in_progress', 'resolved', 'disputed', 'closed', 'rejected'
);

-- 2. Profiles Table (extends auth.users)
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role user_role NOT NULL DEFAULT 'student',
  
  -- Role-specific details
  department TEXT,
  enrollment_no TEXT,
  roll_no TEXT,
  mobile TEXT,
  batch TEXT,
  hostel_name TEXT,
  room_number TEXT,
  staff_id TEXT,
  faculty_id TEXT,
  assigned_area TEXT,
  assigned_hostels TEXT[], -- For Wardens

  -- Platform Gamification & Access Control
  trust_points INTEGER NOT NULL DEFAULT 50,
  warning_count INTEGER NOT NULL DEFAULT 0,
  monthly_reports_used INTEGER NOT NULL DEFAULT 0,
  monthly_report_limit INTEGER NOT NULL DEFAULT 7,
  account_status TEXT NOT NULL DEFAULT 'active',
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Issues Table
CREATE TABLE public.issues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  domain issue_domain NOT NULL,
  category TEXT NOT NULL,
  subcategory TEXT,
  building TEXT NOT NULL,
  floor TEXT NOT NULL,
  area TEXT NOT NULL,
  severity issue_severity NOT NULL DEFAULT 'medium',
  status issue_status NOT NULL DEFAULT 'submitted',
  
  -- Foreign Keys
  reporter_id UUID REFERENCES public.profiles(id) NOT NULL,
  assigned_staff_id UUID REFERENCES public.profiles(id),
  
  -- Media
  image_url TEXT,
  
  -- Metrics
  upvotes INTEGER NOT NULL DEFAULT 0,
  downvotes INTEGER NOT NULL DEFAULT 0,
  supports INTEGER NOT NULL DEFAULT 0,
  
  -- AI Metadata
  detected_issue_type TEXT,
  detected_object TEXT,
  severity_prediction issue_severity,
  image_relevance_confidence NUMERIC,
  suspicious_flag BOOLEAN DEFAULT false,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

-- 4. Issue Votes (prevents duplicate voting)
CREATE TABLE public.issue_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  issue_id UUID REFERENCES public.issues(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  vote_type TEXT NOT NULL CHECK (vote_type IN ('upvote', 'downvote', 'support')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(issue_id, user_id, vote_type) -- User can only cast one of each type per issue
);

-- 5. Trust History
CREATE TABLE public.trust_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  action TEXT NOT NULL,
  points INTEGER NOT NULL,
  issue_id UUID REFERENCES public.issues(id) ON DELETE SET NULL,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Notifications
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL,
  target_role user_role, -- NULL means 'all'
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE, -- specific user target
  is_read BOOLEAN NOT NULL DEFAULT false,
  cta_label TEXT,
  cta_url TEXT,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================
-- Security & Row Level Security (RLS)
-- ==========================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.issue_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trust_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Profiles RLS
CREATE POLICY "Public profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Issues RLS
CREATE POLICY "Issues are viewable by everyone" ON public.issues FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create issues" ON public.issues FOR INSERT WITH CHECK (auth.uid() = reporter_id);
CREATE POLICY "Reporters can update their own issues if submitted" ON public.issues FOR UPDATE USING (auth.uid() = reporter_id AND status = 'submitted');
CREATE POLICY "Staff can update assigned issues" ON public.issues FOR UPDATE USING (auth.uid() = assigned_staff_id);
CREATE POLICY "Admins have full access" ON public.issues FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'developer', 'warden'))
);

-- Votes RLS
CREATE POLICY "Votes are viewable by everyone" ON public.issue_votes FOR SELECT USING (true);
CREATE POLICY "Authenticated users can vote" ON public.issue_votes FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Trigger to update profiles.updated_at
CREATE OR REPLACE FUNCTION update_modified_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_modtime
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE PROCEDURE update_modified_column();

CREATE TRIGGER update_issues_modtime
    BEFORE UPDATE ON public.issues
    FOR EACH ROW
    EXECUTE PROCEDURE update_modified_column();
