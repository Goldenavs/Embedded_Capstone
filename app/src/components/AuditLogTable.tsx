import { Download, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { cn } from '../lib/utils';
import type { DoorLogEntry } from '../types/door';

const SOURCE_FILTERS = [
  'ALL',
  'APP_REMOTE',
  'MANUAL_OVERRIDE',
  'AUTO_LOCK',
  'FORCED_ENTRY',
  'DOOR_AJAR',
  'DOORBELL_PRESS',
] as const;

export function AuditLogTable() {
  const [logs, setLogs] = useState<DoorLogEntry[]>([]);
  const [activeFilter, setActiveFilter] = useState<string>('ALL');
  const [loading, setLoading] = useState(false);

  const fetchLogs = useCallback(async () => {
    const client = supabase;
    if (!client) return;

    setLoading(true);
    const { data, error } = await client
      .from('door_logs')
      .select('id, created_at, lock_state, door_state, alarm_active, trigger_source')
      .order('created_at', { ascending: false })
      .limit(100);

    if (!error && data) {
      setLogs(data as DoorLogEntry[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const client = supabase;
    if (!client) return;

    let active = true;

    client
      .from('door_logs')
      .select('id, created_at, lock_state, door_state, alarm_active, trigger_source')
      .order('created_at', { ascending: false })
      .limit(100)
      .then(({ data, error }) => {
        if (active && !error && data) {
          setLogs(data as DoorLogEntry[]);
        }
      });

    const channel = client
      .channel('door_logs_table')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'door_logs' },
        (payload) => {
          const newRow = payload.new as DoorLogEntry;
          setLogs((prev) => [newRow, ...prev].slice(0, 100));
        },
      )
      .subscribe();

    return () => {
      active = false;
      client.removeChannel(channel);
    };
  }, []);

  const filteredLogs = useMemo(() => {
    if (activeFilter === 'ALL') return logs;
    return logs.filter((entry) => entry.trigger_source === activeFilter);
  }, [logs, activeFilter]);

  const handleExportCsv = () => {
    const header = ['id', 'created_at', 'lock_state', 'door_state', 'alarm_active', 'trigger_source'];
    const rows = filteredLogs.map((row) =>
      [
        row.id,
        row.created_at,
        row.lock_state,
        row.door_state,
        String(row.alarm_active),
        row.trigger_source,
      ]
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(','),
    );
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `door_logs_${activeFilter.toLowerCase()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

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

      <div className="flex flex-1 flex-col gap-5 p-6">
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
              disabled={loading}
              onClick={fetchLogs}
              className="btn-brutal-sm font-mono-ui flex items-center gap-1.5 bg-[var(--paper)] px-3 py-2 text-xs font-bold uppercase tracking-wider text-[var(--ink)] hover:bg-[var(--shade)] disabled:opacity-50"
            >
              <RefreshCw className={cn('h-3.5 w-3.5', loading && 'animate-spin')} />
              Refresh
            </button>
            <button
              type="button"
              disabled={filteredLogs.length === 0}
              onClick={handleExportCsv}
              className="btn-brutal-sm font-mono-ui flex items-center gap-1.5 bg-[var(--accent)] px-3 py-2 text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)] hover:bg-[var(--accent-strong)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        {/* Trigger Source Filter Chips */}
        <div className="flex flex-wrap gap-2">
          {SOURCE_FILTERS.map((filter) => {
            const isSelected = activeFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={
                  isSelected
                    ? 'btn-brutal-sm font-mono-ui bg-[var(--accent-soft)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#241725]'
                    : 'btn-brutal-sm font-mono-ui bg-[var(--paper)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--ink)] hover:bg-[var(--shade)]'
                }
              >
                {filter}
              </button>
            );
          })}
        </div>

        {/* Scrollable Audit Log Table Container */}
        <div className="rounded-brutal min-h-0 max-h-[52vh] flex-1 overflow-y-auto overflow-x-auto border-2 border-[var(--ink)] bg-[var(--paper)]">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="sticky top-0 z-10 bg-[var(--shade)]">
              <tr className="font-mono-ui border-b-2 border-[var(--ink)] text-[11px] font-bold uppercase tracking-wider">
                <th className="px-4 py-2.5">Timestamp</th>
                <th className="px-4 py-2.5">Lock</th>
                <th className="px-4 py-2.5">Door</th>
                <th className="px-4 py-2.5">Alarm</th>
                <th className="px-4 py-2.5">Source</th>
              </tr>
            </thead>
            <tbody className="font-mono-ui text-xs">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td className="px-4 py-4 text-[var(--muted)]" colSpan={5}>
                    {supabase
                      ? 'No audit log entries match this filter yet.'
                      : 'Supabase is not configured in app/.env.'}
                  </td>
                </tr>
              ) : (
                filteredLogs.map((entry) => (
                  <tr key={entry.id} className="border-b border-[var(--ink)]/20">
                    <td className="px-4 py-3 text-[var(--muted)]">
                      {new Date(entry.created_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 font-bold">{entry.lock_state}</td>
                    <td className="px-4 py-3">{entry.door_state}</td>
                    <td className="px-4 py-3">
                      {entry.alarm_active ? 'true' : 'false'}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded border border-[var(--ink)] bg-[var(--accent-wash)] px-1.5 py-0.5 text-[10px] font-bold">
                        {entry.trigger_source}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
