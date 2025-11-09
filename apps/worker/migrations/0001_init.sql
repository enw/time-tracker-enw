-- Users and authentication
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  name TEXT,
  created_at INTEGER NOT NULL DEFAULT (strftime('%s','now')),
  last_login_at INTEGER
);

-- Workspaces (solo freelancer now, future multi-member)
CREATE TABLE IF NOT EXISTS workspaces (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL REFERENCES users(id),
  name TEXT NOT NULL,
  tz TEXT DEFAULT 'UTC',
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS workspaces_owner_idx ON workspaces(owner_id);

-- Projects
CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id),
  name TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#3B68FF',
  created_at INTEGER NOT NULL,
  archived_at INTEGER
);
CREATE UNIQUE INDEX IF NOT EXISTS projects_workspace_name_idx
  ON projects(workspace_id, name);

-- Entry sources (manual, calendar, automatic)
CREATE TABLE IF NOT EXISTS entry_sources (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL CHECK(type IN ('manual','calendar','app')),
  external_id TEXT,
  metadata TEXT,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id),
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS entry_sources_workspace_idx
  ON entry_sources(workspace_id);

-- Time entries
CREATE TABLE IF NOT EXISTS time_entries (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  workspace_id TEXT NOT NULL REFERENCES workspaces(id),
  project_id TEXT REFERENCES projects(id),
  source_id TEXT REFERENCES entry_sources(id),
  label TEXT NOT NULL,
  notes TEXT,
  start_ts INTEGER NOT NULL,
  end_ts INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS time_entries_workspace_start_idx
  ON time_entries(workspace_id, start_ts DESC);

-- Calendar sources
CREATE TABLE IF NOT EXISTS calendar_sources (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id),
  user_id TEXT NOT NULL REFERENCES users(id),
  provider TEXT NOT NULL CHECK(provider IN ('google','microsoft')),
  account_email TEXT NOT NULL,
  encrypted_credentials TEXT NOT NULL,
  sync_cursor TEXT,
  last_synced_at INTEGER,
  status TEXT NOT NULL CHECK(status IN ('active','error','revoked')) DEFAULT 'active'
);
CREATE UNIQUE INDEX IF NOT EXISTS calendar_sources_account_idx
  ON calendar_sources(workspace_id, account_email);

-- Automatic context events
CREATE TABLE IF NOT EXISTS auto_context_events (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id),
  user_id TEXT NOT NULL REFERENCES users(id),
  source_app TEXT NOT NULL,
  window_title TEXT,
  started_at INTEGER NOT NULL,
  ended_at INTEGER NOT NULL,
  confidence REAL CHECK(confidence BETWEEN 0 AND 1),
  suggested_project_id TEXT REFERENCES projects(id),
  status TEXT NOT NULL CHECK(status IN ('pending','applied','dismissed')) DEFAULT 'pending',
  time_entry_id TEXT REFERENCES time_entries(id)
);
CREATE INDEX IF NOT EXISTS auto_context_workspace_status_idx
  ON auto_context_events(workspace_id, status, started_at DESC);

-- Goals
CREATE TABLE IF NOT EXISTS goals (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id),
  user_id TEXT NOT NULL REFERENCES users(id),
  type TEXT NOT NULL CHECK(type IN ('daily','weekly')),
  target_hours REAL NOT NULL,
  created_at INTEGER NOT NULL,
  active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1))
);

-- Integrations placeholder
CREATE TABLE IF NOT EXISTS integrations (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id),
  user_id TEXT NOT NULL REFERENCES users(id),
  type TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('active','error','revoked')) DEFAULT 'active',
  config TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS integrations_workspace_type_idx
  ON integrations(workspace_id, type);

