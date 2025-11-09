# D1 Schema Draft (Core Entities)

This schema supports the solo freelancer-first release while leaving room for future team and budgeting features.

## Entity Relationships (Mermaid ERD)

```mermaid
erDiagram
    USERS ||--o{ WORKSPACES : "owns"
    USERS ||--o{ TIME_ENTRIES : "records"
    USERS ||--o{ INTEGRATIONS : "authorizes"
    WORKSPACES ||--o{ PROJECTS : "contains"
    WORKSPACES ||--o{ CALENDAR_SOURCES : "syncs"
    PROJECTS ||--o{ TIME_ENTRIES : "categorizes"
    TIME_ENTRIES ||--o{ ENTRY_SOURCES : "derived from"
    WORKSPACES ||--o{ AUTO_CONTEXT_EVENTS : "logs"
    WORKSPACES ||--o{ GOALS : "tracks"
```

## Tables

### `users`
| Column | Type | Notes |
| --- | --- | --- |
| `id` | TEXT PRIMARY KEY | `uuid()` |
| `email` | TEXT UNIQUE NOT NULL | Lowercased |
| `password_hash` | TEXT NOT NULL | Argon2id digest |
| `name` | TEXT | Display name |
| `created_at` | INTEGER NOT NULL DEFAULT (strftime('%s','now')) |
| `last_login_at` | INTEGER | Epoch seconds |

### `workspaces`
| Column | Type | Notes |
| --- | --- | --- |
| `id` | TEXT PRIMARY KEY |
| `owner_id` | TEXT NOT NULL REFERENCES users(id) |
| `name` | TEXT NOT NULL |
| `tz` | TEXT | IANA timezone |
| `created_at` | INTEGER NOT NULL |

For v1 each user has a single workspace; later we can allow multiple by user.

### `projects`
| Column | Type | Notes |
| --- | --- | --- |
| `id` | TEXT PRIMARY KEY |
| `workspace_id` | TEXT NOT NULL REFERENCES workspaces(id) |
| `name` | TEXT NOT NULL |
| `color` | TEXT NOT NULL DEFAULT '#3B68FF' |
| `archived_at` | INTEGER | Soft delete |

### `time_entries`
| Column | Type | Notes |
| --- | --- | --- |
| `id` | TEXT PRIMARY KEY |
| `user_id` | TEXT NOT NULL REFERENCES users(id) |
| `workspace_id` | TEXT NOT NULL REFERENCES workspaces(id) |
| `project_id` | TEXT REFERENCES projects(id) |
| `source_id` | TEXT REFERENCES entry_sources(id) |
| `label` | TEXT NOT NULL |
| `notes` | TEXT |
| `start_ts` | INTEGER NOT NULL |
| `end_ts` | INTEGER | Null while running |
| `duration_seconds` | INTEGER GENERATED ALWAYS AS (CASE WHEN end_ts IS NULL THEN NULL ELSE end_ts - start_ts END) STORED |
| `created_at` | INTEGER NOT NULL |
| `updated_at` | INTEGER NOT NULL |

### `entry_sources`
Captures provenance (manual, calendar, automatic context).

| Column | Type | Notes |
| --- | --- | --- |
| `id` | TEXT PRIMARY KEY |
| `type` | TEXT CHECK(type IN ('manual','calendar','app')) NOT NULL |
| `external_id` | TEXT | Calendar event ID, app hash, etc. |
| `metadata` | TEXT | JSON blob |
| `workspace_id` | TEXT NOT NULL REFERENCES workspaces(id) |
| `created_at` | INTEGER NOT NULL |

### `calendar_sources`
| Column | Type | Notes |
| --- | --- | --- |
| `id` | TEXT PRIMARY KEY |
| `workspace_id` | TEXT NOT NULL REFERENCES workspaces(id) |
| `user_id` | TEXT NOT NULL REFERENCES users(id) |
| `provider` | TEXT CHECK(provider IN ('google','microsoft')) |
| `account_email` | TEXT NOT NULL |
| `encrypted_credentials` | TEXT NOT NULL | Encrypted with Workers Secrets |
| `sync_cursor` | TEXT | Stores delta token |
| `last_synced_at` | INTEGER |
| `status` | TEXT CHECK(status IN ('active','error','revoked')) DEFAULT 'active' |

### `auto_context_events`
Raw activity ingest from desktop helper. Users can promote events into time entries.

| Column | Type | Notes |
| --- | --- | --- |
| `id` | TEXT PRIMARY KEY |
| `workspace_id` | TEXT NOT NULL REFERENCES workspaces(id) |
| `user_id` | TEXT NOT NULL REFERENCES users(id) |
| `source_app` | TEXT NOT NULL |
| `window_title` | TEXT |
| `started_at` | INTEGER NOT NULL |
| `ended_at` | INTEGER NOT NULL |
| `confidence` | REAL CHECK(confidence BETWEEN 0 AND 1) |
| `suggested_project_id` | TEXT REFERENCES projects(id) |
| `status` | TEXT CHECK(status IN ('pending','applied','dismissed')) DEFAULT 'pending' |
| `time_entry_id` | TEXT REFERENCES time_entries(id) |

### `goals`
Daily/weekly targets per workspace.

| Column | Type | Notes |
| --- | --- | --- |
| `id` | TEXT PRIMARY KEY |
| `workspace_id` | TEXT NOT NULL |
| `user_id` | TEXT NOT NULL |
| `type` | TEXT CHECK(type IN ('daily','weekly')) |
| `target_hours` | REAL NOT NULL |
| `created_at` | INTEGER NOT NULL |
| `active` | INTEGER CHECK(active IN (0,1)) DEFAULT 1 |

### `integrations`
Generic table for third-party connections (future).

| Column | Type | Notes |
| --- | --- | --- |
| `id` | TEXT PRIMARY KEY |
| `workspace_id` | TEXT NOT NULL |
| `user_id` | TEXT NOT NULL |
| `type` | TEXT | e.g., `slack`, `jira` |
| `status` | TEXT CHECK(status IN ('active','error','revoked')) |
| `config` | TEXT | JSON |
| `created_at` | INTEGER NOT NULL |

## Index Recommendations
- `time_entries`: index on `(workspace_id, start_ts)` for range queries.
- `auto_context_events`: index on `(workspace_id, status, started_at DESC)` for suggestion queue.
- `calendar_sources`: unique `(workspace_id, account_email)`.
- `projects`: unique `(workspace_id, name)` to avoid duplicates.

## Migration Notes
- Use `wrangler d1 migrations` to create versioned SQL files.
- Default timestamps stored as epoch seconds to simplify analytics.
- Future team features can introduce `workspace_members` without altering existing tables.

---

This schema underpins the upcoming Worker APIs and ensures we can report on personal productivity metrics while keeping room for team expansion.


