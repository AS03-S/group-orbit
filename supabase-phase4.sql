-- ============================================================
-- Group Orbit — Phase 4 Schema Migration
-- Run this in your Supabase SQL Editor
-- ============================================================

-- ─── Add new columns to profiles ─────────────────────────────

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS reading_tone TEXT DEFAULT 'classic';

-- Backfill email from auth.users
UPDATE profiles
SET email = au.email
FROM auth.users au
WHERE profiles.id = au.id
  AND profiles.email IS NULL;

-- ─── Update daily_readings columns ──────────────────────────
-- Old columns: vibe_check, brutal_roast
-- New columns: at_a_glance, pressure_points_json

-- Add new columns
ALTER TABLE daily_readings ADD COLUMN IF NOT EXISTS at_a_glance TEXT;
ALTER TABLE daily_readings ADD COLUMN IF NOT EXISTS pressure_points_json TEXT;

-- Remove old columns (safe — they contained cached data only)
ALTER TABLE daily_readings DROP COLUMN IF EXISTS vibe_check;
ALTER TABLE daily_readings DROP COLUMN IF EXISTS brutal_roast;

-- ─── void_readings ──────────────────────────────────────────

CREATE TABLE IF NOT EXISTS void_readings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_void_readings_user ON void_readings(user_id);

ALTER TABLE void_readings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own void readings"
  ON void_readings FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own void readings"
  ON void_readings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- ─── friendships ────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS friendships (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  friend_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted')),
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (user_id, friend_id)
);

CREATE INDEX IF NOT EXISTS idx_friendships_user ON friendships(user_id);
CREATE INDEX IF NOT EXISTS idx_friendships_friend ON friendships(friend_id);

ALTER TABLE friendships ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read friendships they're part of"
  ON friendships FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR auth.uid() = friend_id);

CREATE POLICY "Users can create friend requests"
  ON friendships FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update friendships sent to them"
  ON friendships FOR UPDATE
  TO authenticated
  USING (auth.uid() = friend_id);

CREATE POLICY "Users can delete friendships they're part of"
  ON friendships FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id OR auth.uid() = friend_id);

-- ─── compatibility_reports ──────────────────────────────────

CREATE TABLE IF NOT EXISTS compatibility_reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user1_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  user2_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  mode TEXT NOT NULL CHECK (mode IN ('romantic', 'friendship', 'coworker')),
  report_json TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_compat_users ON compatibility_reports(user1_id, user2_id);

ALTER TABLE compatibility_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read compatibility reports they're part of"
  ON compatibility_reports FOR SELECT
  TO authenticated
  USING (auth.uid() = user1_id OR auth.uid() = user2_id);

CREATE POLICY "Users can create compatibility reports"
  ON compatibility_reports FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user1_id OR auth.uid() = user2_id);

-- ─── placement_interpretations ──────────────────────────────

CREATE TABLE IF NOT EXISTS placement_interpretations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  planet TEXT NOT NULL,
  interpretation_json TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (user_id, planet)
);

ALTER TABLE placement_interpretations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own interpretations"
  ON placement_interpretations FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own interpretations"
  ON placement_interpretations FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own interpretations"
  ON placement_interpretations FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- ─── Update existing RLS policies if needed ─────────────────

-- Allow users to delete their own daily readings (for profile update cache invalidation)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Users can delete own daily readings' AND tablename = 'daily_readings'
  ) THEN
    CREATE POLICY "Users can delete own daily readings"
      ON daily_readings FOR DELETE
      TO authenticated
      USING (auth.uid() = user_id);
  END IF;
END $$;

-- Allow users to delete their own natal charts (for profile update)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Users can delete own natal charts' AND tablename = 'natal_charts'
  ) THEN
    CREATE POLICY "Users can delete own natal charts"
      ON natal_charts FOR DELETE
      TO authenticated
      USING (auth.uid() = user_id);
  END IF;
END $$;

-- Allow users to update their own profile
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Users can update own profile' AND tablename = 'profiles'
  ) THEN
    CREATE POLICY "Users can update own profile"
      ON profiles FOR UPDATE
      TO authenticated
      USING (auth.uid() = id);
  END IF;
END $$;

-- Allow users to delete their own profile
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Users can delete own profile' AND tablename = 'profiles'
  ) THEN
    CREATE POLICY "Users can delete own profile"
      ON profiles FOR DELETE
      TO authenticated
      USING (auth.uid() = id);
  END IF;
END $$;

-- Allow users to update their own natal charts (for recalculation)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Users can update own natal charts' AND tablename = 'natal_charts'
  ) THEN
    CREATE POLICY "Users can update own natal charts"
      ON natal_charts FOR UPDATE
      TO authenticated
      USING (auth.uid() = user_id);
  END IF;
END $$;
