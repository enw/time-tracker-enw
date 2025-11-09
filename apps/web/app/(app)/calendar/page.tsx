export default function CalendarPage() {
  return (
    <div className="flex flex-col gap-8">
      <section className="card flex flex-col gap-3">
        <h1 className="text-3xl font-semibold text-neutral-900">Calendar overlay</h1>
        <p className="text-neutral-500">
          Calendar connectors are wired into the Worker OAuth pipeline. Once provider APIs are
          enabled, events will populate here and feed the suggestion engine automatically.
        </p>
      </section>
      <section className="card flex flex-col gap-3 text-sm text-neutral-600">
        <p className="font-semibold text-neutral-900">Current status</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>OAuth handshake ready for Google/Microsoft calendars</li>
          <li>Sync jobs written to the <code>calendar-sync</code> queue with cursor persistence</li>
          <li>Events will be rendered in this overlay once provider fetch is completed</li>
        </ul>
      </section>
    </div>
  );
}


