export default function SettingsPage() {
  return (
    <div className="flex flex-col gap-8">
      <section className="card flex flex-col gap-3">
        <h1 className="text-3xl font-semibold text-neutral-900">Settings</h1>
        <p className="text-neutral-500">
          Manage the desktop helper, feature flags, and integrations. Backed by KV, Durable Objects,
          and Queues in the Worker.
        </p>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="card flex flex-col gap-3">
          <h2 className="section-heading">Automatic tracking</h2>
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-600">Desktop helper</span>
            <span className="rounded-pill bg-accent/10 px-3 py-1 text-sm font-semibold text-accent">
              Device keys enabled
            </span>
          </div>
          <p className="text-sm text-neutral-500">
            Register a device via the API (`POST /api/devices`) to receive a scoped key. Use the key
            when posting activity to `/api/activity` from the desktop agent.
          </p>
        </div>

        <div className="card flex flex-col gap-3">
          <h2 className="section-heading">Feature flags</h2>
          <p className="text-sm text-neutral-500">
            Flags live in the `FEATURE_FLAGS` KV namespace. Example payload:
          </p>
          <pre className="rounded-card bg-surfaceMuted p-3 text-xs text-neutral-600">
            {`{"enabled": true, "rollout": 0.5}`}
          </pre>
          <p className="text-sm text-neutral-500">
            The Worker samples <code>auto-context</code> traffic client-side and skips ingestion when
            disabled.
          </p>
        </div>
      </section>
    </div>
  );
}


