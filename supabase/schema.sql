-- VolunteerBridge Database Schema
-- Run this in your Supabase SQL editor

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- For full-text search

-- ============================================================
-- ENUMS
-- ============================================================

CREATE TYPE compensation_type AS ENUM ('unpaid', 'stipend', 'paid_hourly', 'paid_fixed');
CREATE TYPE commitment_type AS ENUM ('one_time', 'weekly', 'flexible', 'full_time');
CREATE TYPE work_category AS ENUM (
  'education', 'environment', 'health', 'youth', 'elderly',
  'animals', 'arts', 'food', 'housing', 'legal',
  'technology', 'sports', 'disaster_relief', 'advocacy', 'other'
);
CREATE TYPE org_status AS ENUM ('pending', 'verified', 'suspended');
CREATE TYPE listing_status AS ENUM ('draft', 'active', 'closed', 'expired');

-- ============================================================
-- PROFILES (extends Supabase auth.users)
-- ============================================================

CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  city TEXT,
  bio TEXT,
  skills TEXT[],
  is_org_admin BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ORGANIZATIONS
-- ============================================================

CREATE TABLE organizations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  admin_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  mission TEXT,
  logo_url TEXT,
  website TEXT,
  city TEXT NOT NULL,
  address TEXT,
  category work_category,
  status org_status DEFAULT 'pending',
  volunteer_count INTEGER DEFAULT 0,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- OPPORTUNITIES (listings)
-- ============================================================

CREATE TABLE opportunities (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  org_id UUID REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category work_category NOT NULL,
  city TEXT NOT NULL,
  compensation_type compensation_type NOT NULL,
  compensation_amount DECIMAL(10,2), -- NULL for unpaid
  compensation_currency TEXT DEFAULT 'INR',
  commitment commitment_type NOT NULL,
  commitment_hours_per_week INTEGER,
  positions_available INTEGER DEFAULT 1,
  positions_filled INTEGER DEFAULT 0,
  skills_required TEXT[],
  start_date DATE,
  end_date DATE,
  application_url TEXT,
  status listing_status DEFAULT 'active',
  search_vector TSVECTOR,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Full-text search index
CREATE INDEX opportunities_search_idx ON opportunities USING GIN(search_vector);

-- Update search vector on insert/update
CREATE OR REPLACE FUNCTION update_opportunity_search_vector()
RETURNS TRIGGER AS $$
BEGIN
  NEW.search_vector = to_tsvector('english',
    COALESCE(NEW.title, '') || ' ' ||
    COALESCE(NEW.description, '') || ' ' ||
    COALESCE(NEW.city, '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_opportunity_search
  BEFORE INSERT OR UPDATE ON opportunities
  FOR EACH ROW EXECUTE FUNCTION update_opportunity_search_vector();

-- ============================================================
-- BOOKMARKS
-- ============================================================

CREATE TABLE bookmarks (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  opportunity_id UUID REFERENCES opportunities(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, opportunity_id)
);

-- ============================================================
-- EMAIL ALERTS
-- ============================================================

CREATE TABLE email_alerts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  email TEXT NOT NULL, -- allow non-logged-in alerts
  city TEXT,
  category work_category,
  compensation_type compensation_type,
  is_active BOOLEAN DEFAULT TRUE,
  last_sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- EXPRESSIONS OF INTEREST
-- ============================================================

CREATE TABLE expressions_of_interest (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  opportunity_id UUID REFERENCES opportunities(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE expressions_of_interest ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read all, only edit own
CREATE POLICY "Profiles are viewable by everyone" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Organizations: public read, admin edit
CREATE POLICY "Organizations are viewable by everyone" ON organizations FOR SELECT USING (status != 'suspended');
CREATE POLICY "Org admins can update their org" ON organizations FOR UPDATE USING (auth.uid() = admin_id);
CREATE POLICY "Authenticated users can create orgs" ON organizations FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Opportunities: public read active, org admin manages
CREATE POLICY "Active opportunities are public" ON opportunities FOR SELECT USING (status = 'active');
CREATE POLICY "Org admins can manage their listings" ON opportunities FOR ALL USING (
  EXISTS (SELECT 1 FROM organizations o WHERE o.id = org_id AND o.admin_id = auth.uid())
);

-- Bookmarks: users manage their own
CREATE POLICY "Users manage own bookmarks" ON bookmarks FOR ALL USING (auth.uid() = user_id);

-- Email alerts: users manage their own
CREATE POLICY "Users manage own alerts" ON email_alerts FOR ALL USING (auth.uid() = user_id OR user_id IS NULL);

-- Expressions: org admins can read, anyone can insert
CREATE POLICY "Anyone can express interest" ON expressions_of_interest FOR INSERT WITH CHECK (true);
CREATE POLICY "Org admins can view expressions" ON expressions_of_interest FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM opportunities op
    JOIN organizations o ON o.id = op.org_id
    WHERE op.id = opportunity_id AND o.admin_id = auth.uid()
  )
);

-- ============================================================
-- SEED DATA (sample opportunities)
-- ============================================================

-- Note: In production, organizations and users must be created first.
-- This seed assumes you've created test accounts via Supabase Auth.

-- ============================================================
-- FUNCTIONS
-- ============================================================

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Update updated_at automatically
CREATE OR REPLACE FUNCTION touch_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER touch_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION touch_updated_at();
CREATE TRIGGER touch_orgs_updated_at BEFORE UPDATE ON organizations FOR EACH ROW EXECUTE FUNCTION touch_updated_at();
CREATE TRIGGER touch_opps_updated_at BEFORE UPDATE ON opportunities FOR EACH ROW EXECUTE FUNCTION touch_updated_at();
