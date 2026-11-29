import { DoorClosed, DoorOpen, ShieldAlert, ShieldCheck, Timer, VolumeX } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../lib/utils';
import type { CommandPayload, TelemetryPayload } from '../types/door';

const DEFAULT_AJAR_TIMEOUT_SEC = 30;

interface SecurityAlarmCardProps {
  telemetry: TelemetryPayload;
  onSendCommand: (payload: CommandPayload) => void;
}

function alarmLabel(telemetry: TelemetryPayload): string {
  if (!telemetry.alarmActive) return 'PERIMETER SECURE';
  return telemetry.triggerSource === 'DOOR_AJAR' ? 'DOOR LEFT OPEN' : 'FORCED ENTRY';
}

export function SecurityAlarmCard({
  telemetry,
  onSendCommand,
}: SecurityAlarmCardProps) {
  const isClosed = telemetry.doorState === 'CLOSED';
  const deviceAjarTimeout = telemetry.ajarTimeoutSec ?? DEFAULT_AJAR_TIMEOUT_SEC;
  const [ajarDraft, setAjarDraft] = useState(deviceAjarTimeout);
  const [syncedAjarTimeout, setSyncedAjarTimeout] = useState(deviceAjarTimeout);
  if (syncedAjarTimeout !== deviceAjarTimeout) {
    // Device reported a new value: move the slider to match it.
    setSyncedAjarTimeout(deviceAjarTimeout);
    setAjarDraft(deviceAjarTimeout);
  }
  const ajarDirty = ajarDraft !== deviceAjarTimeout;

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
          <div
            className={cn(
              'rounded-brutal border-2 border-[var(--ink)] p-4',
              telemetry.alarmActive ? 'bg-[var(--danger)] text-[#FAF5E8]' : 'bg-[var(--shade)]',
            )}
          >
            <span
              className={cn(
                'font-mono-ui text-[10px] font-bold uppercase tracking-wider',
                telemetry.alarmActive ? 'text-[#FAF5E8]' : 'text-[var(--muted)]',
              )}
            >
              INTRUSION STATUS
            </span>
            <p className="font-display mt-1 flex items-center gap-2 text-lg font-bold">
              {telemetry.alarmActive ? (
                <ShieldAlert className="h-5 w-5 animate-pulse" />
              ) : (
                <ShieldCheck className="h-5 w-5 text-[var(--accent)]" />
              )}
              {alarmLabel(telemetry)}
            </p>
          </div>

          <div className="rounded-brutal border-2 border-[var(--ink)] bg-[var(--shade)] p-4">
            <span className="font-mono-ui text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
              AJAR TIMEOUT (ON DEVICE)
            </span>
            <p className="font-display mt-1 text-lg font-bold">{deviceAjarTimeout}s</p>
          </div>
        </div>

        {/* Ajar Timeout Setting */}
        <div className="rounded-brutal border-2 border-[var(--ink)] bg-[var(--shade)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Timer className="h-4 w-4 text-[var(--accent)]" />
              <span className="font-mono-ui text-xs font-bold uppercase tracking-wider">
                DOOR-AJAR ALARM AFTER
              </span>
            </div>
            <span className="font-mono-ui rounded border-2 border-[var(--ink)] bg-[var(--paper)] px-2 py-0.5 text-xs font-bold">
              {ajarDraft}s
            </span>
          </div>
          <input
            type="range"
            min={10}
            max={120}
            step={5}
            value={ajarDraft}
            onChange={(e) => setAjarDraft(Number(e.target.value))}
            aria-label="Door-ajar alarm timeout in seconds"
            className="mt-3 w-full accent-[var(--accent)]"
          />
          <div className="font-mono-ui mt-1 flex justify-between text-[10px] font-bold uppercase text-[var(--muted)]">
            <span>10s</span>
            <span>60s</span>
            <span>120s</span>
          </div>
          <button
            type="button"
            disabled={!ajarDirty}
            onClick={() => onSendCommand({ ajarTimeoutSec: ajarDraft })}
            className="btn-brutal-sm font-mono-ui mt-3 bg-[var(--paper)] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Apply Timeout
          </button>
        </div>

        {/* 3D Action Button */}
        <button
          type="button"
          disabled={!telemetry.alarmActive}
          onClick={() => onSendCommand({ command: 'SILENCE_ALARM' })}
          className="btn-brutal font-display flex h-13 w-full items-center justify-center gap-2 bg-[var(--accent)] px-6 text-base font-bold text-[var(--accent-ink)] hover:bg-[var(--accent-strong)] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          <VolumeX className="h-5 w-5" />
          Silence Alarm
        </button>
      </div>
    </section>
  );
}
