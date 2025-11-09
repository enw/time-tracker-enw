"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface Project {
  id: string;
  name: string;
  color: string;
}

export default function QuicktrackControls({ projects }: { projects: Project[] }) {
  const router = useRouter();
  const [label, setLabel] = useState('');
  const [projectId, setProjectId] = useState<string>(projects[0]?.id ?? '');
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function startTimer() {
    setLoading(true);
    setStatus(null);
    const res = await fetch('/api/timer/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label: label || undefined, projectId: projectId || undefined }),
    });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      setStatus(payload.error ?? 'Unable to start timer');
    } else {
      setStatus('Timer started');
      router.refresh();
    }
    setLoading(false);
  }

  async function stopTimer() {
    setLoading(true);
    setStatus(null);
    const res = await fetch('/api/timer/stop', { method: 'POST' });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      setStatus(payload.error ?? 'No running timer');
    } else {
      setStatus('Timer stopped');
      router.refresh();
    }
    setLoading(false);
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-card border border-neutral-200 bg-surface p-4">
        <span className="text-sm font-semibold text-neutral-700">Start a session</span>
        <div className="mt-3 flex flex-col gap-3">
          <label className="flex flex-col gap-2 text-sm text-neutral-700">
            Activity
            <input
              className="rounded-input border border-neutral-200 bg-white px-3 py-2 focus:border-primary focus:outline-none"
              placeholder="Design sprint – Client Alpha"
              value={label}
              onChange={(event) => setLabel(event.target.value)}
            />
          </label>
          <label className="flex flex-col gap-2 text-sm text-neutral-700">
            Project
            <select
              className="rounded-input border border-neutral-200 bg-white px-3 py-2 focus:border-primary focus:outline-none"
              value={projectId}
              onChange={(event) => setProjectId(event.target.value || undefined)}
            >
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
              <option value="">Uncategorized</option>
            </select>
          </label>
        </div>
        <div className="mt-4 flex gap-3">
          <button
            className="rounded-pill bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm disabled:opacity-60"
            onClick={startTimer}
            disabled={loading}
            type="button"
          >
            Start timer
          </button>
          <button
            className="rounded-pill border border-neutral-200 px-4 py-2 text-sm font-semibold text-neutral-700 disabled:opacity-60"
            onClick={stopTimer}
            disabled={loading}
            type="button"
          >
            Stop timer
          </button>
        </div>
        {status ? <p className="mt-3 text-sm text-neutral-500">{status}</p> : null}
      </div>
      <div className="rounded-card border border-neutral-200 bg-surface p-4">
        <span className="text-sm font-semibold text-neutral-700">Desktop helper</span>
        <p className="mt-3 text-sm text-neutral-500">
          Install the Quicktrack desktop app to trigger this shortcut anywhere. Device keys sync in
          Settings &gt; Automatic tracking.
        </p>
      </div>
    </div>
  );
}

