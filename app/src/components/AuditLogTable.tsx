export function AuditLogTable() {
  return (
    <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Cloud Telemetry & Audit Log</h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Member 4 · Supabase door_logs & CSV Export
          </p>
        </div>
        <button
          type="button"
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-medium"
        >
          Export CSV
        </button>
      </div>

      <p className="text-sm text-[var(--text-secondary)]">
        Audit log table & triggerSource filters skeleton.
      </p>
    </section>
  );
}
