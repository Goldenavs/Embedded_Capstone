import { Download, RefreshCw } from 'lucide-react';

const PLACEHOLDER_FILTERS = [
  'ALL',
  'APP_REMOTE',
  'MANUAL_OVERRIDE',
  'AUTO_LOCK',
  'FORCED_ENTRY',
  'DOORBELL_PRESS',
];

export function AuditLogTable() {
  return (
    <section className="rounded-brutal shadow-brutal flex flex-1 flex-col overflow-hidden border-2 border-[var(--ink)] bg-[var(--paper)]">
      {/* Window Titlebar */}
      <div className="flex items-center justify-between border-b-2 border-[var(--ink)] bg-[var(--ink)] px-4 py-2 text-[var(--canvas)]">
        <span className="font-mono-ui text-[11px] font-bold uppercase tracking-[0.18em]">
          FEATURE 04 · TELEMETRY & AUDIT LOG
        </span>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-[2px] border border-[var(--canvas)] bg-[var(--sage)]" />
          <span className="h-2.5 w-2.5 rounded-[2px] border border-[var(--canvas)] bg-[var(--accent-soft)]" />
          <span className="h-2.5 w-2.5 rounded-[2px] border border-[var(--canvas)] bg-[var(--accent)]" />
        </div>
      </div>

      <div className="space-y-5 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="font-mono-ui rounded-brutal inline-block border-2 border-[var(--ink)] bg-[var(--accent-wash)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--ink)]">
              MEMBER 4 · SUPABASE DOOR_LOGS
            </span>
            <h1 className="font-display mt-2 text-3xl font-black tracking-[-0.03em] sm:text-4xl">
              AUDIT TRAIL
            </h1>
            <p className="mt-1 text-sm text-[var(--ink-soft)]">
              Historical hardware & app state transitions from AWS IoT Rules.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              className="btn-brutal-sm font-mono-ui flex items-center gap-1.5 bg-[var(--paper)] px-3 py-2 text-xs font-bold uppercase tracking-wider text-[var(--ink)] hover:bg-[var(--shade)]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
            <button
              type="button"
              className="btn-brutal-sm font-mono-ui flex items-center gap-1.5 bg-[var(--accent)] px-3 py-2 text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)] hover:bg-[var(--accent-strong)]"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        {/* Trigger Source Filter Chips */}
        <div className="flex flex-wrap gap-2">
          {PLACEHOLDER_FILTERS.map((filter, idx) => (
            <button
              key={filter}
              type="button"
              className={
                idx === 0
                  ? 'btn-brutal-sm font-mono-ui bg-[var(--accent-soft)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#241725]'
                  : 'btn-brutal-sm font-mono-ui bg-[var(--paper)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--ink)] hover:bg-[var(--shade)]'
              }
            >
              {filter}
            </button>
          ))}
        </div>

        {/* Table Skeleton */}
        <div className="rounded-brutal overflow-x-auto border-2 border-[var(--ink)]">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="font-mono-ui border-b-2 border-[var(--ink)] bg-[var(--shade)] text-[11px] font-bold uppercase tracking-wider">
                <th className="px-4 py-2.5">Timestamp</th>
                <th className="px-4 py-2.5">Lock</th>
                <th className="px-4 py-2.5">Door</th>
                <th className="px-4 py-2.5">Alarm</th>
                <th className="px-4 py-2.5">Source</th>
              </tr>
            </thead>
            <tbody className="font-mono-ui text-xs">
              <tr className="border-b border-[var(--ink)]/20">
                <td className="px-4 py-3 text-[var(--muted)]">2026-11-28 17:45:00</td>
                <td className="px-4 py-3 font-bold">LOCKED</td>
                <td className="px-4 py-3">CLOSED</td>
                <td className="px-4 py-3">false</td>
                <td className="px-4 py-3">
                  <span className="rounded border border-[var(--ink)] bg-[var(--accent-wash)] px-1.5 py-0.5 text-[10px] font-bold">
                    BOOT
                  </span>
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-[var(--muted)]">—</td>
                <td className="px-4 py-3 text-[var(--muted)]" colSpan={4}>
                  Placeholder rows · live Supabase query will populate here
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
