export default function AutomaticTrackingPage() {
  return (
    <div className="flex flex-col gap-8">
      <section className="card flex flex-col gap-3">
        <h1 className="text-3xl font-semibold text-neutral-900">Automatic tracking</h1>
        <p className="text-neutral-500">
          Desktop context and calendar events fill gaps in your timesheet. Connect the desktop helper
          to begin ingesting window activity and enable the <code>auto-context</code> feature flag to
          surface suggestions.
        </p>
        <div className="rounded-card border border-neutral-200 bg-surfaceMuted p-4 text-sm text-neutral-600">
          <p className="font-semibold text-neutral-900">What’s implemented</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Device registration and API ingestion (persisted in D1)</li>
            <li>Queue-backed processing ready for calendar + context enrichment</li>
            <li>Feature flag rollout control via KV namespace</li>
          </ul>
          <p className="mt-3">
            UI review + approval workflow will ship after the provider integrations land. For now,
            monitor suggestions from the API or analytics dashboards.
          </p>
        </div>
      </section>
    </div>
  );
}


