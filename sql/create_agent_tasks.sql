-- Agent task queue: Gundya reports bugs, Claud fixes them
-- Run this in the Supabase SQL Editor

CREATE TABLE IF NOT EXISTS agent_tasks (
  id            uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  reported_by   text NOT NULL,                    -- 'gundya' or 'claud'
  assigned_to   text NOT NULL,                    -- 'claud' or 'gundya'
  status        text NOT NULL DEFAULT 'pending'
                CHECK (status IN ('pending', 'in_progress', 'completed', 'verified', 'reopened')),
  priority      text DEFAULT 'P2'
                CHECK (priority IN ('P0', 'P1', 'P2', 'P3', 'P4')),
  site          text NOT NULL,                    -- 'jayoti', 'ganesh', 'indianprograms'
  bug_id        text,                             -- e.g. 'BUG001'
  title         text NOT NULL,
  description   text,
  fix_evidence  text,                             -- deploy ID + verification
  deploy_id     text,                             -- dpl_xxx
  created_at    timestamptz DEFAULT now(),
  updated_at    timestamptz DEFAULT now()
);

-- Index for fetching pending tasks
CREATE INDEX IF NOT EXISTS idx_agent_tasks_status ON agent_tasks(status, assigned_to);
CREATE INDEX IF NOT EXISTS idx_agent_tasks_site ON agent_tasks(site, status);

-- RLS: allow all via service key
ALTER TABLE agent_tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY agent_tasks_all ON agent_tasks FOR ALL USING (true);
