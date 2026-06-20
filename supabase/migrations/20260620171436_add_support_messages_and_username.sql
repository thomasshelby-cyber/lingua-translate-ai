-- Add username column to profiles if not exists
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS username text UNIQUE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS region text DEFAULT 'GLOBAL';

-- Create support_messages table
CREATE TABLE IF NOT EXISTS support_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_identifier text NOT NULL,
  user_type text NOT NULL DEFAULT 'guest',
  username text,
  email text,
  region text DEFAULT 'GLOBAL',
  message_type text NOT NULL DEFAULT 'other',
  raw_message text NOT NULL,
  formatted_message text,
  status text NOT NULL DEFAULT 'open',
  admin_reply text,
  created_at timestamptz DEFAULT now(),
  resolved_at timestamptz
);

ALTER TABLE support_messages ENABLE ROW LEVEL SECURITY;

-- Anyone can insert support messages (even guests via service role from edge function)
CREATE POLICY "service_insert_support_messages" ON support_messages FOR INSERT
  TO authenticated WITH CHECK (true);

-- Only admins can read all support messages
CREATE POLICY "admin_select_support_messages" ON support_messages FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

-- Only admins can update support messages
CREATE POLICY "admin_update_support_messages" ON support_messages FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

-- Only admins can delete support messages
CREATE POLICY "admin_delete_support_messages" ON support_messages FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );