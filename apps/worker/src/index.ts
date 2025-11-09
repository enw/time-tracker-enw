import { Hono } from 'hono';
import { createMiddleware } from 'hono/factory';
import { sign, verify } from 'hono/jwt';
import { DurableObject } from 'cloudflare:workers';

interface Env {
  DB: D1Database;
  SESSIONS: KVNamespace;
  FEATURE_FLAGS: KVNamespace;
  JWT_SECRET: string;
  TIMER_HUB: DurableObjectNamespace<TimerHub>;
  CALENDAR_SYNC: Queue<CalendarSyncMessage>;
  ACTIVITY_QUEUE: Queue<ActivityIngestMessage>;
  ANALYTICS?: AnalyticsEngineDataset;
}

type App = Hono<{ Bindings: Env; Variables: { userId: string } }>;

const app: App = new Hono();

const auth = createMiddleware<App>(async (c, next) => {
  const token =
    c.req.header('Authorization')?.replace('Bearer ', '') ??
    (await c.req.cookie('session'));

  if (!token) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  try {
    const payload = await verify(token, c.env.JWT_SECRET);
    if (!payload || typeof payload !== 'object' || !('sub' in payload)) {
      return c.json({ error: 'Invalid token' }, 401);
    }

    const userId = String((payload as { sub: string }).sub);
    c.set('userId', userId);
    await next();
  } catch (error) {
    console.error('JWT verification failed', error);
    return c.json({ error: 'Unauthorized' }, 401);
  }
});

app.get('/health', (c) =>
  c.json({
    status: 'ok',
    region: c.env?.CF_REGION ?? 'unknown',
  }),
);

app.post('/auth/register', async (c) => {
  const { email, password, name } = (await c.req.json().catch(() => ({}))) as {
    email?: string;
    password?: string;
    name?: string;
  };

  if (!email || !password) {
    return c.json({ error: 'Missing email or password' }, 400);
  }

  const existing = await c.env.DB.prepare(
    `SELECT id FROM users WHERE email = ?`,
  )
    .bind(email.toLowerCase())
    .first();

  if (existing) {
    return c.json({ error: 'Email already registered' }, 409);
  }

  const userId = crypto.randomUUID();
  const workspaceId = crypto.randomUUID();
  const { hash, salt } = await hashPassword(password);

  await c.env.DB.batch([
    c.env.DB.prepare(
      `INSERT INTO users (id, email, password_hash, password_salt, name, created_at)
       VALUES (?, ?, ?, ?, ?, strftime('%s','now'))`,
    ).bind(userId, email.toLowerCase(), hash, salt, name ?? null),
    c.env.DB.prepare(
      `INSERT INTO workspaces (id, owner_id, name, tz, created_at)
       VALUES (?, ?, ?, 'UTC', strftime('%s','now'))`,
    ).bind(workspaceId, userId, name ? `${name}'s workspace` : 'My workspace'),
  ]);

  const token = await issueSession(c.env, userId);

  recordAnalytics(c.env, 'user_registered', {
    userId,
    workspaceId,
    blobs: [email.toLowerCase()],
  });

  return c.json({
    token,
    user: { id: userId, email: email.toLowerCase(), name: name ?? null },
  });
});

app.post('/auth/login', async (c) => {
  const { email, password } = (await c.req.json()) as {
    email?: string;
    password?: string;
  };

  if (!email || !password) {
    return c.json({ error: 'Missing credentials' }, 400);
  }

  const user = await c.env.DB.prepare(
    `SELECT id, password_hash, password_salt FROM users WHERE email = ?`,
  )
    .bind(email.toLowerCase())
    .first<{ id: string; password_hash: string; password_salt: string }>();

  if (!user) {
    return c.json({ error: 'Invalid credentials' }, 401);
  }

  const derived = await hashPassword(password, user.password_salt);
  if (derived.hash !== user.password_hash) {
    return c.json({ error: 'Invalid credentials' }, 401);
  }

  const sessionToken = await issueSession(c.env, user.id);

  recordAnalytics(c.env, 'user_logged_in', {
    userId: user.id,
    blobs: [email.toLowerCase()],
  });

  return c.json({ token: sessionToken });
});

app.post('/auth/logout', auth, async (c) => {
  const token =
    c.req.header('Authorization')?.replace('Bearer ', '') ??
    (await c.req.cookie('session'));

  if (token) {
    await c.env.SESSIONS.delete(token);
  }

  return c.json({ status: 'ok' });
});

app.post('/api/devices', auth, async (c) => {
  const userId = c.get('userId');
  const workspaceId = await ensureWorkspace(c.env.DB, userId);
  const { deviceName = 'Device', platform = 'unknown' } = (await c.req.json().catch(() => ({}))) as {
    deviceName?: string;
    platform?: string;
  };

  const deviceId = crypto.randomUUID();
  const deviceKey = crypto.randomUUID().replace(/-/g, '');
  const expiresAt = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30;

  const keyHash = await hashKey(deviceKey);

  await c.env.SESSIONS.put(
    `device:${deviceId}`,
    JSON.stringify({ userId, workspaceId, keyHash, deviceName, platform }),
    { expiration: expiresAt },
  );

  return c.json({
    deviceId,
    deviceKey,
    expiresAt: new Date(expiresAt * 1000).toISOString(),
  });
});

app.post('/api/integrations/calendar/authorize', auth, async (c) => {
  const userId = c.get('userId');
  const { provider, redirectUri } = (await c.req.json().catch(() => ({}))) as {
    provider?: 'google' | 'microsoft';
    redirectUri?: string;
  };

  if (!provider || !redirectUri) {
    return c.json({ error: 'provider and redirectUri required' }, 400);
  }

  const workspaceId = await ensureWorkspace(c.env.DB, userId);
  const state = crypto.randomUUID();
  const codeVerifier = crypto.randomUUID();

  await c.env.SESSIONS.put(
    `oauth:calendar:${state}`,
    JSON.stringify({ userId, workspaceId, provider, codeVerifier, redirectUri }),
    { expirationTtl: 15 * 60 },
  );

  const authorizeUrl = buildAuthorizationUrl(provider, {
    state,
    redirectUri,
    codeVerifier,
  });

  return c.json({ authorizeUrl, state });
});

app.use('/api/*', auth);

app.get('/oauth/calendar/callback', async (c) => {
  const url = new URL(c.req.url);
  const state = url.searchParams.get('state');
  const code = url.searchParams.get('code');
  const error = url.searchParams.get('error');

  if (error) {
    console.error('Calendar OAuth error', error);
    return c.json({ error: 'authorization_failed', details: error }, 400);
  }

  if (!state || !code) {
    return c.json({ error: 'invalid_request' }, 400);
  }

  const raw = await c.env.SESSIONS.get(`oauth:calendar:${state}`);
  if (!raw) {
    return c.json({ error: 'state_expired' }, 400);
  }

  await c.env.SESSIONS.delete(`oauth:calendar:${state}`);

  const payload = JSON.parse(raw) as {
    userId: string;
    workspaceId: string;
    provider: 'google' | 'microsoft';
    codeVerifier: string;
    redirectUri: string;
  };

  // Simulate token exchange; in production call provider token endpoint.
  const fakeRefreshToken = `refresh_${crypto.randomUUID()}`;
  const fakeAccessToken = `access_${crypto.randomUUID()}`;
  const sourceId = crypto.randomUUID();

  const encrypted = await encryptToken(c.env.JWT_SECRET, {
    refreshToken: fakeRefreshToken,
    accessToken: fakeAccessToken,
  });

  await c.env.DB.prepare(
    `INSERT INTO calendar_sources (id, workspace_id, user_id, provider, account_email, encrypted_credentials, sync_cursor, last_synced_at, status)
     VALUES (?, ?, ?, ?, ?, ?, NULL, NULL, 'active')
     ON CONFLICT(id) DO UPDATE SET encrypted_credentials=excluded.encrypted_credentials, status='active'`,
  )
    .bind(
      sourceId,
      payload.workspaceId,
      payload.userId,
      payload.provider,
      `user@${payload.provider}.example`,
      encrypted,
    )
    .run();

  await c.env.CALENDAR_SYNC.send({
    calendarSourceId: sourceId,
    provider: payload.provider,
    workspaceId: payload.workspaceId,
    userId: payload.userId,
    mode: 'full',
  });

  return Response.redirect(`${payload.redirectUri}?status=connected`, 302);
});

app.get('/api/me', async (c) => {
  const userId = c.get('userId');
  const profile = await c.env.DB.prepare(
    `SELECT id, email, name FROM users WHERE id = ?`,
  )
    .bind(userId)
    .first();

  if (!profile) {
    return c.json({ error: 'User not found' }, 404);
  }

  return c.json({ user: profile });
});

app.post('/api/timer/start', async (c) => {
  const userId = c.get('userId');
  const body = (await c.req.json().catch(() => ({}))) as {
    projectId?: string;
    label?: string;
    startedAt?: number;
  };

  const workspaceId = await ensureWorkspace(c.env.DB, userId);
  const hubId = c.env.TIMER_HUB.idFromName(userId);
  const stub = c.env.TIMER_HUB.get(hubId);
  const response = await stub.fetch(new URL('/start', c.req.url).toString(), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      ...body,
      userId,
      workspaceId,
    }),
  });
  return response;
});

app.post('/api/timer/stop', async (c) => {
  const userId = c.get('userId');
  const workspaceId = await ensureWorkspace(c.env.DB, userId);
  const hubId = c.env.TIMER_HUB.idFromName(userId);
  const stub = c.env.TIMER_HUB.get(hubId);
  const response = await stub.fetch(new URL('/stop', c.req.url).toString(), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ userId, workspaceId }),
  });
  return response;
});

app.get('/api/projects', async (c) => {
  const userId = c.get('userId');
  const workspaceId = await ensureWorkspace(c.env.DB, userId);
  const projects = await c.env.DB.prepare(
    `SELECT id, name, color, archived_at FROM projects WHERE workspace_id = ? AND (archived_at IS NULL OR archived_at = 0) ORDER BY name`,
  )
    .bind(workspaceId)
    .all();

  return c.json({
    projects: projects.results ?? [],
  });
});

app.post('/api/projects', async (c) => {
  const userId = c.get('userId');
  const workspaceId = await ensureWorkspace(c.env.DB, userId);
  const body = (await c.req.json().catch(() => ({}))) as {
    name?: string;
    color?: string;
  };

  if (!body.name) {
    return c.json({ error: 'Project name required' }, 400);
  }

  const id = crypto.randomUUID();
  await c.env.DB.prepare(
    `INSERT INTO projects (id, workspace_id, name, color, created_at, archived_at) VALUES (?, ?, ?, ?, strftime('%s','now'), NULL)`,
  )
    .bind(id, workspaceId, body.name, body.color ?? '#3B68FF')
    .run();

  return c.json({ project: { id, name: body.name, color: body.color ?? '#3B68FF' } }, 201);
});

app.put('/api/projects/:id', async (c) => {
  const userId = c.get('userId');
  const workspaceId = await ensureWorkspace(c.env.DB, userId);
  const projectId = c.req.param('id');
  const body = (await c.req.json().catch(() => ({}))) as {
    name?: string;
    color?: string;
    archived?: boolean;
  };

  const updates: string[] = [];
  const values: unknown[] = [];

  if (body.name) {
    updates.push('name = ?');
    values.push(body.name);
  }
  if (body.color) {
    updates.push('color = ?');
    values.push(body.color);
  }
  if (typeof body.archived === 'boolean') {
    updates.push('archived_at = ?');
    values.push(
      body.archived ? Math.floor(Date.now() / 1000) : null,
    );
  }

  if (!updates.length) {
    return c.json({ error: 'No updates provided' }, 400);
  }

  await c.env.DB.prepare(
    `UPDATE projects SET ${updates.join(', ')} WHERE id = ? AND workspace_id = ?`,
  )
    .bind(...values, projectId, workspaceId)
    .run();

  return c.json({ status: 'updated' });
});

app.get('/api/time-entries', async (c) => {
  const userId = c.get('userId');
  const workspaceId = await ensureWorkspace(c.env.DB, userId);
  const { from, to } = c.req.query();

  const predicates = ['te.workspace_id = ?'];
  const params: unknown[] = [workspaceId];
  if (from) {
    predicates.push('te.start_ts >= ?');
    params.push(Date.parse(from) / 1000);
  }
  if (to) {
    predicates.push('te.start_ts <= ?');
    params.push(Date.parse(to) / 1000);
  }

  const entries = await c.env.DB.prepare(
    `
      SELECT te.id,
             te.label,
             te.notes,
             te.start_ts,
             te.end_ts,
             te.project_id,
             p.name AS project_name,
             p.color AS project_color,
             es.type AS source_type
      FROM time_entries te
      LEFT JOIN projects p ON te.project_id = p.id
      LEFT JOIN entry_sources es ON te.source_id = es.id
      WHERE ${predicates.join(' AND ')}
      ORDER BY te.start_ts DESC
    `,
  )
    .bind(...params)
    .all();

  const formatted =
    entries.results?.map((row) => ({
      id: row.id,
      label: row.label,
      notes: row.notes,
      start: toISO(row.start_ts),
      end: row.end_ts ? toISO(row.end_ts) : null,
      project: row.project_id
        ? {
            id: row.project_id,
            name: row.project_name,
            color: row.project_color,
          }
        : null,
      source: row.source_type,
    })) ?? [];

  return c.json({ entries: formatted });
});

app.post('/api/time-entries', async (c) => {
  const userId = c.get('userId');
  const workspaceId = await ensureWorkspace(c.env.DB, userId);
  const body = (await c.req.json().catch(() => ({}))) as {
    label?: string;
    notes?: string;
    start?: string;
    end?: string | null;
    projectId?: string | null;
  };

  if (!body.label || !body.start) {
    return c.json({ error: 'Label and start time required' }, 400);
  }

  const id = crypto.randomUUID();
  const sourceId = crypto.randomUUID();

  await c.env.DB.batch([
    c.env.DB.prepare(
      `INSERT INTO entry_sources (id, type, workspace_id, metadata, created_at) VALUES (?, ?, ?, ?, strftime('%s','now'))`,
    ).bind(sourceId, 'manual', workspaceId, JSON.stringify({ createdVia: 'api' })),
    c.env.DB.prepare(
      `INSERT INTO time_entries (id, user_id, workspace_id, project_id, source_id, label, notes, start_ts, end_ts, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, strftime('%s','now'), strftime('%s','now'))`,
    ).bind(
      id,
      userId,
      workspaceId,
      body.projectId ?? null,
      sourceId,
      body.label,
      body.notes ?? null,
      Date.parse(body.start) / 1000,
      body.end ? Date.parse(body.end) / 1000 : null,
    ),
  ]);

  const durationSeconds = body.end
    ? Math.max(0, Math.floor(Date.parse(body.end) / 1000) - Math.floor(Date.parse(body.start) / 1000))
    : 0;

  recordAnalytics(c.env, 'time_entry_created', {
    workspaceId,
    userId,
    doubles: [durationSeconds],
    blobs: [body.projectId ?? 'unassigned'],
  });

  return c.json({ id }, 201);
});

app.patch('/api/time-entries/:id', async (c) => {
  const userId = c.get('userId');
  const workspaceId = await ensureWorkspace(c.env.DB, userId);
  const entryId = c.req.param('id');
  const body = (await c.req.json().catch(() => ({}))) as {
    label?: string;
    notes?: string | null;
    start?: string;
    end?: string | null;
    projectId?: string | null;
  };

  const updates: string[] = [];
  const values: unknown[] = [];

  if (body.label) {
    updates.push('label = ?');
    values.push(body.label);
  }
  if (body.notes !== undefined) {
    updates.push('notes = ?');
    values.push(body.notes);
  }
  if (body.projectId !== undefined) {
    updates.push('project_id = ?');
    values.push(body.projectId);
  }
  if (body.start) {
    updates.push('start_ts = ?');
    values.push(Date.parse(body.start) / 1000);
  }
  if (body.end !== undefined) {
    updates.push('end_ts = ?');
    values.push(body.end ? Date.parse(body.end) / 1000 : null);
  }

  if (!updates.length) {
    return c.json({ error: 'No updates provided' }, 400);
  }

  updates.push('updated_at = strftime(\'%s\',\'now\')');

  await c.env.DB.prepare(
    `UPDATE time_entries SET ${updates.join(', ')} WHERE id = ? AND workspace_id = ?`,
  )
    .bind(...values, entryId, workspaceId)
    .run();

  return c.json({ status: 'updated' });
});

app.delete('/api/time-entries/:id', async (c) => {
  const userId = c.get('userId');
  const workspaceId = await ensureWorkspace(c.env.DB, userId);
  const entryId = c.req.param('id');

  await c.env.DB.prepare(
    `DELETE FROM time_entries WHERE id = ? AND workspace_id = ?`,
  )
    .bind(entryId, workspaceId)
    .run();

  return c.json({ status: 'deleted' });
});

app.get('/api/analytics/summary', async (c) => {
  const userId = c.get('userId');
  const workspaceId = await ensureWorkspace(c.env.DB, userId);
  const { range = '7d' } = c.req.query();

  const now = Math.floor(Date.now() / 1000);
  const windowStart = range === '30d' ? now - 60 * 60 * 24 * 30 : now - 60 * 60 * 24 * 7;

  const totals = await c.env.DB.prepare(
    `
      SELECT
        SUM(COALESCE(te.end_ts, ? ) - te.start_ts) AS duration_seconds
      FROM time_entries te
      WHERE te.workspace_id = ? AND te.start_ts >= ?
    `,
  )
    .bind(now, workspaceId, windowStart)
    .first<{ duration_seconds: number | null }>();

  const byProject = await c.env.DB.prepare(
    `
      SELECT p.id, p.name, p.color,
             SUM(COALESCE(te.end_ts, ?) - te.start_ts) AS seconds
      FROM time_entries te
      LEFT JOIN projects p ON te.project_id = p.id
      WHERE te.workspace_id = ? AND te.start_ts >= ?
      GROUP BY p.id, p.name, p.color
      ORDER BY seconds DESC
    `,
  )
    .bind(now, workspaceId, windowStart)
    .all();

  return c.json({
    range,
    totalSeconds: totals?.duration_seconds ?? 0,
    breakdown:
      byProject.results?.map((row) => ({
        projectId: row.id,
        name: row.name ?? 'Uncategorized',
        color: row.color ?? '#667085',
        seconds: row.seconds ?? 0,
      })) ?? [],
  });
});

export class TimerHub extends DurableObject {
  private readonly storage: DurableObjectStorage;
  private readonly ctx: DurableObjectState;
  private readonly env: Env;

  constructor(state: DurableObjectState, env: Env) {
    super(state, env);
    this.storage = state.storage;
    this.ctx = state;
    this.env = env;
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    switch (url.pathname) {
      case '/start':
        return this.handleStart(request);
      case '/stop':
        return this.handleStop();
      default:
        return new Response('Not Found', { status: 404 });
    }
  }

  private async handleStart(request: Request): Promise<Response> {
    const body = (await request.json().catch(() => ({}))) as {
      userId?: string;
      workspaceId?: string;
      projectId?: string;
      label?: string;
      startedAt?: number;
    };

    const startedAt = body.startedAt ?? Date.now();

    await this.storage.put('active_timer', {
      userId: body.userId ?? null,
      workspaceId: body.workspaceId ?? null,
      projectId: body.projectId ?? null,
      label: body.label ?? null,
      startedAt,
    });

    if (body.userId && body.workspaceId) {
      recordAnalytics(this.env, 'timer_started', {
        userId: body.userId,
        workspaceId: body.workspaceId,
        blobs: [body.projectId ?? 'unassigned'],
      });
    }

    return Response.json({
      status: 'running',
      startedAt,
    });
  }

  private async handleStop(): Promise<Response> {
    const timer = await this.storage.get<{
      userId: string | null;
      workspaceId: string | null;
      projectId: string | null;
      label: string | null;
      startedAt: number;
    }>('active_timer');

    if (!timer) {
      return Response.json({ error: 'No active timer' }, { status: 400 });
    }

    await this.storage.delete('active_timer');

    if (!timer.userId || !timer.workspaceId) {
      return Response.json(
        {
          status: 'stopped',
          startedAt: timer.startedAt,
          endedAt: Date.now(),
          label: timer.label,
          projectId: timer.projectId,
          warning: 'Timer stopped but workspace context missing; entry not persisted.',
        },
        { status: 202 },
      );
    }

    try {
      const sourceId = crypto.randomUUID();
      await this.env.DB.batch([
        this.env.DB.prepare(
          `INSERT INTO entry_sources (id, type, workspace_id, metadata, created_at) VALUES (?, ?, ?, ?, strftime('%s','now'))`,
        ).bind(
          sourceId,
          'manual',
          timer.workspaceId,
          JSON.stringify({ createdVia: 'timer-stop' }),
        ),
        this.env.DB.prepare(
          `INSERT INTO time_entries (id, user_id, workspace_id, project_id, source_id, label, notes, start_ts, end_ts, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, strftime('%s','now'), strftime('%s','now'))`,
        ).bind(
          crypto.randomUUID(),
          timer.userId,
          timer.workspaceId,
          timer.projectId,
          sourceId,
          timer.label ?? 'Quicktrack session',
          null,
          Math.floor(timer.startedAt / 1000),
          Math.floor(Date.now() / 1000),
        ),
      ]);
    } catch (error) {
      console.error('Failed to persist timer entry', error);
      return Response.json(
        { error: 'Timer stopped but entry not saved' },
        { status: 500 },
      );
    }

    recordAnalytics(this.env, 'timer_stopped', {
      userId: timer.userId,
      workspaceId: timer.workspaceId,
      doubles: [Math.floor(Date.now() / 1000) - Math.floor(timer.startedAt / 1000)],
      blobs: [timer.projectId ?? 'unassigned'],
    });

    return Response.json({
      status: 'stopped',
      startedAt: timer.startedAt,
      endedAt: Date.now(),
      label: timer.label,
      projectId: timer.projectId,
    });
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    console.log('TimerHub received message', message);
    ws.send(JSON.stringify({ ok: true }));
  }

  async webSocketClose(ws: WebSocket): Promise<void> {
    ws.close(1000, 'TimerHub closing');
  }
}

app.post('/api/activity', async (c) => {
  const deviceId = c.req.header('X-Device-Id');
  const deviceKey = c.req.header('X-Device-Key');

  if (!deviceId || !deviceKey) {
    return c.json({ error: 'missing_device_credentials' }, 401);
  }

  const deviceRecord = await c.env.SESSIONS.get(`device:${deviceId}`, 'json') as
    | {
        userId: string;
        workspaceId: string;
        keyHash: string;
      }
    | undefined;

  if (!deviceRecord) {
    return c.json({ error: 'unknown_device' }, 401);
  }

  const providedHash = await hashKey(deviceKey);
  if (providedHash !== deviceRecord.keyHash) {
    return c.json({ error: 'invalid_device_key' }, 401);
  }

  const body = (await c.req.json().catch(() => ({}))) as {
    events?: Array<{
      sourceApp?: string;
      windowTitle?: string;
      startedAt?: string;
      endedAt?: string;
      confidence?: number;
    }>;
  };

  if (!body.events || !Array.isArray(body.events) || body.events.length === 0) {
    return c.json({ error: 'no_events_provided' }, 400);
  }

  if (!(await isFeatureEnabled(c.env, 'auto-context', deviceRecord.userId))) {
    return c.json({ error: 'feature_disabled' }, 403);
  }

  const sanitized = body.events
    .map((event) => sanitizeActivity(event))
    .filter((event): event is ActivityPayload => event !== null);

  if (sanitized.length === 0) {
    return c.json({ error: 'invalid_events' }, 400);
  }

  await c.env.ACTIVITY_QUEUE.sendBatch(
    sanitized.map((event) => ({
      body: {
        kind: 'activity',
        userId: deviceRecord.userId,
        workspaceId: deviceRecord.workspaceId,
        deviceId,
        event,
      } satisfies ActivityIngestMessage,
    })),
  );

  recordAnalytics(c.env, 'activity_ingested', {
    workspaceId: deviceRecord.workspaceId,
    userId: deviceRecord.userId,
    doubles: [sanitized.length],
  });

  return c.json({ accepted: sanitized.length });
});

export default {
  fetch: (request: Request, env: Env, ctx: ExecutionContext) =>
    app.fetch(request, env, ctx),
  queue: async (batch: MessageBatch, env: Env) => {
    if (batch.queue === 'calendar-sync') {
      for (const msg of batch.messages) {
        const body = msg.body as CalendarSyncMessage;
        try {
          await syncCalendar(env, body);
        } catch (error) {
          console.error('Calendar sync failed', error);
          msg.retry();
        }
      }
      return;
    }

    if (batch.queue === 'activity-events') {
      for (const msg of batch.messages) {
        const body = msg.body as ActivityIngestMessage;
        try {
          await persistActivity(env, body);
        } catch (error) {
          console.error('Activity ingest failed', error);
          msg.retry();
        }
      }
      return;
    }

    console.warn('Unhandled queue batch for queue', batch.queue);
  },
};

async function ensureWorkspace(db: D1Database, userId: string): Promise<string> {
  const workspace = await db
    .prepare(`SELECT id FROM workspaces WHERE owner_id = ? ORDER BY created_at LIMIT 1`)
    .bind(userId)
    .first<{ id: string }>();

  if (workspace?.id) {
    return workspace.id;
  }

  const id = crypto.randomUUID();
  await db
    .prepare(
      `INSERT INTO workspaces (id, owner_id, name, tz, created_at)
       VALUES (?, ?, 'My Workspace', 'UTC', strftime('%s','now'))`,
    )
    .bind(id, userId)
    .run();
  return id;
}

function toISO(timestampSeconds: number | null | undefined): string | null {
  if (!timestampSeconds) return null;
  return new Date(timestampSeconds * 1000).toISOString();
}

interface CalendarSyncMessage {
  calendarSourceId: string;
  provider: 'google' | 'microsoft';
  workspaceId: string;
  userId: string;
  mode: 'full' | 'delta';
  cursor?: string | null;
}

interface ActivityPayload {
  sourceApp: string;
  windowTitle: string | null;
  startedAt: string;
  endedAt: string;
  confidence: number;
}

interface ActivityIngestMessage {
  kind: 'activity';
  workspaceId: string;
  userId: string;
  deviceId: string;
  event: ActivityPayload;
}

function buildAuthorizationUrl(
  provider: 'google' | 'microsoft',
  opts: { state: string; redirectUri: string; codeVerifier: string },
) {
  const base =
    provider === 'google'
      ? 'https://accounts.google.com/o/oauth2/v2/auth'
      : 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize';
  const params = new URLSearchParams({
    client_id: 'placeholder-client-id',
    response_type: 'code',
    scope:
      provider === 'google'
        ? 'https://www.googleapis.com/auth/calendar.readonly'
        : 'https://graph.microsoft.com/Calendars.Read',
    redirect_uri: opts.redirectUri,
    state: opts.state,
    code_challenge: opts.codeVerifier,
    code_challenge_method: 'plain',
    access_type: 'offline',
  });
  return `${base}?${params.toString()}`;
}

function encryptToken(secret: string, payload: Record<string, unknown>) {
  const text = JSON.stringify(payload);
  const encoder = new TextEncoder();
  const keyData = encoder.encode(secret.padEnd(32, '0')).slice(0, 32);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const algo = { name: 'AES-GCM', iv };
  return crypto.subtle
    .importKey('raw', keyData, 'AES-GCM', false, ['encrypt'])
    .then((cryptoKey) => crypto.subtle.encrypt(algo, cryptoKey, encoder.encode(text)))
    .then((buffer) => {
      const bytes = new Uint8Array(buffer);
      const combined = new Uint8Array(iv.length + bytes.length);
      combined.set(iv, 0);
      combined.set(bytes, iv.length);
      return btoa(String.fromCharCode(...combined));
    });
}

async function syncCalendar(env: Env, message: CalendarSyncMessage) {
  const source = await env.DB.prepare(
    `SELECT id, workspace_id, user_id, provider, encrypted_credentials, sync_cursor
     FROM calendar_sources WHERE id = ?`,
  )
    .bind(message.calendarSourceId)
    .first<{
      id: string;
      workspace_id: string;
      user_id: string;
      provider: string;
      encrypted_credentials: string;
      sync_cursor: string | null;
    }>();

  if (!source) {
    console.warn('Missing calendar source', message.calendarSourceId);
    return;
  }

  // Placeholder: in production decrypt token and call provider APIs.
  console.log(
    `Syncing calendar (${message.mode}) for workspace ${source.workspace_id} using provider ${source.provider}`,
  );

  await env.DB.prepare(
    `UPDATE calendar_sources SET sync_cursor = ?, last_synced_at = strftime('%s','now') WHERE id = ?`,
  )
    .bind(message.cursor ?? source.sync_cursor, source.id)
    .run();
}

async function persistActivity(env: Env, message: ActivityIngestMessage) {
  const { event } = message;
  const startedTs = Date.parse(event.startedAt);
  const endedTs = Date.parse(event.endedAt);

  if (Number.isNaN(startedTs) || Number.isNaN(endedTs)) {
    console.warn('Invalid timestamps in activity event', message);
    return;
  }

  const id = crypto.randomUUID();
  await env.DB.prepare(
    `INSERT INTO auto_context_events
     (id, workspace_id, user_id, source_app, window_title, started_at, ended_at, confidence, suggested_project_id, status, time_entry_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, 'pending', NULL)`,
  )
    .bind(
      id,
      message.workspaceId,
      message.userId,
      event.sourceApp,
      event.windowTitle,
      Math.floor(startedTs / 1000),
      Math.floor(endedTs / 1000),
      event.confidence,
    )
    .run();

  console.log('Stored activity event', id);
}

function sanitizeActivity(event: Record<string, unknown>): ActivityPayload | null {
  const sourceApp = typeof event.sourceApp === 'string' ? event.sourceApp.slice(0, 120) : null;
  const windowTitle =
    typeof event.windowTitle === 'string' ? event.windowTitle.slice(0, 240) : null;
  const startedAt = typeof event.startedAt === 'string' ? event.startedAt : null;
  const endedAt = typeof event.endedAt === 'string' ? event.endedAt : null;
  const confidence =
    typeof event.confidence === 'number' && event.confidence >= 0 && event.confidence <= 1
      ? Number(event.confidence.toFixed(2))
      : 0.5;

  if (!sourceApp || !startedAt || !endedAt) {
    return null;
  }

  return { sourceApp, windowTitle, startedAt, endedAt, confidence };
}

async function hashKey(key: string): Promise<string> {
  const data = new TextEncoder().encode(key);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function hashPassword(
  password: string,
  saltBase64?: string,
): Promise<{ hash: string; salt: string }> {
  const encoder = new TextEncoder();
  const salt = saltBase64 ? fromBase64(saltBase64) : crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations: 150_000,
      hash: 'SHA-256',
    },
    keyMaterial,
    256,
  );
  const hashBytes = new Uint8Array(derivedBits);
  return {
    hash: toBase64(hashBytes),
    salt: saltBase64 ?? toBase64(salt),
  };
}

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (const b of bytes) {
    binary += String.fromCharCode(b);
  }
  return btoa(binary);
}

function fromBase64(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function issueSession(env: Env, userId: string): Promise<string> {
  const sessionToken = await sign(
    { sub: userId, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 },
    env.JWT_SECRET,
  );

  await env.SESSIONS.put(sessionToken, userId, { expirationTtl: 60 * 60 * 24 });
  return sessionToken;
}

function recordAnalytics(
  env: Env,
  event: string,
  opts: {
    workspaceId?: string | null;
    userId?: string | null;
    doubles?: number[];
    blobs?: string[];
  } = {},
): void {
  if (!env.ANALYTICS) {
    return;
  }
  try {
    env.ANALYTICS.writeDataPoint({
      indexes: [
        opts.workspaceId ?? 'unknown-workspace',
        opts.userId ?? 'unknown-user',
      ],
      blobs: [event, ...(opts.blobs ?? [])],
      doubles: opts.doubles ?? [],
    });
  } catch (error) {
    console.warn('Failed to write analytics datapoint', error);
  }
}

interface FeatureFlagRecord {
  enabled: boolean;
  rollout?: number;
}

async function isFeatureEnabled(env: Env, feature: string, userId: string): Promise<boolean> {
  try {
    const record = (await env.FEATURE_FLAGS.get(`feature:${feature}`, 'json')) as
      | FeatureFlagRecord
      | null;
    if (!record) {
      return true;
    }
    if (record.rollout == null) {
      return record.enabled;
    }
    const pct = await hashToPercentage(`${feature}:${userId}`);
    return pct <= record.rollout;
  } catch (error) {
    console.warn('Feature flag lookup failed', feature, error);
    return true;
  }
}

async function hashToPercentage(input: string): Promise<number> {
  const encoder = new TextEncoder();
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(input));
  const bytes = new Uint8Array(digest);
  const value =
    (bytes[0] << 24) | (bytes[1] << 16) | (bytes[2] << 8) | bytes[3];
  const unsigned = value >>> 0;
  return (unsigned / 0xffffffff) * 100;
}

