-- Run this in your Supabase SQL Editor (Dashboard > SQL Editor)
-- Project: curios_phrasecraft

-- 1. Create the allowed_emails table
CREATE TABLE IF NOT EXISTS allowed_emails (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE allowed_emails ENABLE ROW LEVEL SECURITY;

-- 2. Allow anyone (including unauthenticated users) to check if their email is approved
CREATE POLICY "anyone_can_check_email"
  ON allowed_emails FOR SELECT
  USING (true);

-- 3. Only authenticated users can insert — we'll rely on the app to restrict this
CREATE POLICY "authenticated_can_insert"
  ON allowed_emails FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

-- 4. Only authenticated users can delete
CREATE POLICY "authenticated_can_delete"
  ON allowed_emails FOR DELETE
  USING (auth.role() = 'authenticated');

-- 5. Add your admin email so you can sign up first
INSERT INTO allowed_emails (email) VALUES ('deeppurpledye@gmail.com')
ON CONFLICT (email) DO NOTHING;

-- 6. Create the custom_phrases table (syncs across devices)
CREATE TABLE IF NOT EXISTS custom_phrases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  text text NOT NULL,
  context text NOT NULL,
  category_id text NOT NULL,
  subcategory_id text NOT NULL,
  category_name text NOT NULL,
  subcategory_name text NOT NULL,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  user_email text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE custom_phrases ENABLE ROW LEVEL SECURITY;

-- Each student can only see their own phrases
CREATE POLICY "own_phrases_select"
  ON custom_phrases FOR SELECT
  USING (user_id = auth.uid());

-- Insert is forced to own user_id by both app and RLS
CREATE POLICY "own_phrases_insert"
  ON custom_phrases FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Only the owner can delete their own phrases
CREATE POLICY "own_phrases_delete"
  ON custom_phrases FOR DELETE
  USING (user_id = auth.uid());

-- 7. Disable email confirmation (required for students):
-- Go to Auth > Settings > General > "Confirm email" → OFF
