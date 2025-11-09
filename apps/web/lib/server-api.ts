import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const API_BASE_URL =
  process.env.WORKER_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  'http://127.0.0.1:8787';

interface FetchOptions extends RequestInit {
  token?: string;
  cache?: RequestCache;
}

async function forwardedFetch<T>(path: string, { token, ...init }: FetchOptions = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('Content-Type', 'application/json');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
    cache: init.cache ?? 'no-store',
  });

  if (!res.ok) {
    throw new Error(`API request failed: ${res.status} ${res.statusText}`);
  }

  return (await res.json()) as T;
}

export async function requireSession(): Promise<{ token: string; user: CurrentUser }> {
  const token = cookies().get('session')?.value;
  if (!token) redirect('/login');

  const user = await getCurrentUser(token).catch(() => null);
  if (!user) {
    redirect('/login');
  }

  return { token, user };
}

export interface CurrentUser {
  id: string;
  email: string;
  name?: string | null;
}

export async function getCurrentUser(token: string): Promise<CurrentUser> {
  const data = await forwardedFetch<{ user: CurrentUser }>('/api/me', { token });
  return data.user;
}

export interface AnalyticsSummary {
  range: string;
  totalSeconds: number;
  breakdown: Array<{ projectId: string | null; name: string; color: string; seconds: number }>;
}

export async function getAnalyticsSummary(token: string): Promise<AnalyticsSummary> {
  return forwardedFetch<AnalyticsSummary>('/api/analytics/summary', { token });
}

export interface TimeEntry {
  id: string;
  label: string;
  notes: string | null;
  start: string;
  end: string | null;
  source: string | null;
  project: { id: string; name: string; color: string } | null;
}

export async function getRecentTimeEntries(
  token: string,
  limit = 10,
): Promise<TimeEntry[]> {
  const data = await forwardedFetch<{ entries: TimeEntry[] }>(
    `/api/time-entries?limit=${limit}`,
    { token },
  ).catch(async (err) => {
    // API currently ignores limit parameter; fetch all and slice client-side
    const all = await forwardedFetch<{ entries: TimeEntry[] }>('/api/time-entries', { token });
    return { entries: all.entries.slice(0, limit) };
  });

  return data.entries.slice(0, limit);
}

export interface Project {
  id: string;
  name: string;
  color: string;
  archived_at?: number | null;
}

export async function getProjects(token: string): Promise<Project[]> {
  const data = await forwardedFetch<{ projects: Project[] }>('/api/projects', { token });
  return data.projects;
}

export async function startQuicktrackSession(token: string, payload: {
  label?: string;
  projectId?: string;
}) {
  return forwardedFetch('/api/timer/start', {
    token,
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function stopQuicktrackSession(token: string) {
  return forwardedFetch('/api/timer/stop', {
    token,
    method: 'POST',
  });
}

