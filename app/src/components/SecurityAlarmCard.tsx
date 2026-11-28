import { DoorClosed, DoorOpen, ShieldAlert, VolumeX } from 'lucide-react';
import { cn } from '../lib/utils';
import type { CommandPayload, TelemetryPayload } from '../types/door';

interface SecurityAlarmCardProps {
  telemetry: TelemetryPayload;
  onSendCommand: (payload: CommandPayload) => void;
}

export function SecurityAlarmCard({
  telemetry,
  onSendCommand,
}: SecurityAlarmCardProps) {
  const isClosed = telemetry.doorState === 'CLOSED';

  return (
    <section className="rounded-brutal shadow-brutal flex flex-1 flex-col overflow-hidden border-2 border-[var(--ink)] bg-[var(--paper)]">
      {/* Window Titlebar */}
      <div className="flex items-center justify-between border-b-2 border-[var(--ink)] bg-[var(--ink)] px-4 py-2 text-[var(--canvas)]">
        <span className="font-mono-ui text-[11px] font-bold uppercase tracking-[0.18em]">
          FEATURE 02 · DOOR INTEGRITY & ALARM
        </span>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-[2px] border border-[var(--canvas)] bg-[var(--sage)]" />
          <span className="h-2.5 w-2.5 rounded-[2px] border border-[var(--canvas)] bg-[var(--accent-soft)]" />
          <span className="h-2.5 w-2.5 rounded-[2px] border border-[var(--canvas)] bg-[var(--accent)]" />
        </div>
      </div>

      <div className="space-y-6 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="font-mono-ui rounded-brutal inline-block border-2 border-[var(--ink)] bg-[var(--accent-wash)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--ink)]">
              MEMBER 2 · MC-38 REED & BUZZER
            </span>
            <h1 className="font-display mt-2 text-3xl font-black tracking-[-0.03em] sm:text-4xl">
              DOOR {telemetry.doorState}
            </h1>
            <p className="mt-1 text-sm text-[var(--ink-soft)]">
              Magnetic contact monitoring & forced-entry intrusion detection.
            </p>
          </div>

          <span
            className={cn(
              'font-mono-ui rounded-brutal shadow-brutal-sm flex items-center gap-1.5 border-2 border-[var(--ink)] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#241725]',
              isClosed ? 'bg-[var(--sage)]' : 'bg-[var(--warning)]',
            )}
          >
            {isClosed ? (
              <DoorClosed className="h-3.5 w-3.5" />
            ) : (
              <DoorOpen className="h-3.5 w-3.5" />
            )}
            {telemetry.doorState}
          </span>
        </div>

        {/* Status Grid */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-brutal border-2 border-[var(--ink)] bg-[var(--shade)] p-4">
            <span className="font-mono-ui text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
              INTRUSION STATUS
            </span>
            <p className="font-display mt-1 flex items-center gap-2 text-lg font-bold">
              <ShieldAlert className="h-5 w-5 text-[var(--accent)]" />
              {telemetry.alarmActive ? 'FORCED ENTRY' : 'PERIMETER SECURE'}
            </p>
          </div>

          <div className="rounded-brutal border-2 border-[var(--ink)] bg-[var(--shade)] p-4">
            <span className="font-mono-ui text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
              AJAR TIMEOUT
            </span>
            <p className="font-display mt-1 text-lg font-bold">
              30s <span className="text-xs font-normal text-[var(--ink-soft)]">(placeholder)</span>
            </p>
          </div>
        </div>

        {/* 3D Action Button */}
        <button
          type="button"
          onClick={() => onSendCommand({ command: 'SILENCE_ALARM' })}
          className="btn-brutal font-display flex h-13 w-full items-center justify-center gap-2 bg-[var(--accent)] px-6 text-base font-bold text-[var(--accent-ink)] hover:bg-[var(--accent-strong)] sm:w-auto"
        >
          <VolumeX className="h-5 w-5" />
          Silence Alarm
        </button>
      </div>
    </section>
  );
}
