import {
  Check,
  DoorClosed,
  DoorOpen,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  SlidersHorizontal,
  Timer,
  VolumeX,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '../lib/utils';
import type { CommandPayload, TelemetryPayload } from '../types/door';

const DEFAULT_AJAR_TIMEOUT_SEC = 30;

interface SecurityAlarmCardProps {
  telemetry: TelemetryPayload;
  doorOpenedAt: number | null;
  ajarDismissedForOpen: boolean;
  onSendCommand: (payload: CommandPayload) => void;
}

function alarmLabel(telemetry: TelemetryPayload): string {
  if (telemetry.alarmSystemEnabled === false) return 'ALARM SYSTEM OFF';
  if (!telemetry.alarmActive) return 'PERIMETER SECURE';
  return telemetry.triggerSource === 'DOOR_AJAR' ? 'DOOR LEFT OPEN' : 'FORCED ENTRY';
}

export function SecurityAlarmCard({
  telemetry,
  doorOpenedAt,
  ajarDismissedForOpen,
  onSendCommand,
}: SecurityAlarmCardProps) {
  const isClosed = telemetry.doorState === 'CLOSED';
  const alarmEnabled = telemetry.alarmSystemEnabled ?? true;
  const minAjarSec = Math.max(
    15,
    telemetry.autoLockEnabled ? telemetry.autoLockDurationSec + 5 : 15,
  );
  const deviceAjarTimeout = Math.max(
    minAjarSec,
    telemetry.ajarTimeoutSec ?? DEFAULT_AJAR_TIMEOUT_SEC,
  );

  const [isEditingTimeout, setIsEditingTimeout] = useState(false);
  const [ajarDraft, setAjarDraft] = useState(deviceAjarTimeout);
  const [syncedAjarTimeout, setSyncedAjarTimeout] = useState(deviceAjarTimeout);
  if (syncedAjarTimeout !== deviceAjarTimeout) {
    setSyncedAjarTimeout(deviceAjarTimeout);
    setAjarDraft(deviceAjarTimeout);
  }

  const isCountdownActive =
    alarmEnabled &&
    !isClosed &&
    !telemetry.alarmActive &&
    !ajarDismissedForOpen &&
    doorOpenedAt !== null &&
    deviceAjarTimeout > 0;

  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!isCountdownActive) return;

    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 500);

    return () => window.clearInterval(interval);
  }, [isCountdownActive]);

  const countdown =
    isCountdownActive && doorOpenedAt !== null
      ? Math.max(
          0,
          deviceAjarTimeout -
            Math.max(0, Math.floor((nowMs - doorOpenedAt) / 1000)),
        )
      : null;

  const handleToggleEditTimeout = () => {
    if (isEditingTimeout) {
      onSendCommand({ ajarTimeoutSec: Math.max(minAjarSec, ajarDraft) });
      setIsEditingTimeout(false);
    } else {
      setAjarDraft(deviceAjarTimeout);
      setIsEditingTimeout(true);
    }
  };

  const displayedTimeout = Math.max(
    minAjarSec,
    isEditingTimeout ? ajarDraft : deviceAjarTimeout,
  );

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

      <div className="flex flex-1 flex-col justify-between gap-5 p-6">
        {/* 1. Upper Row + Top-Right Ajar Alarm Countdown */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="font-mono-ui rounded-brutal inline-block border-2 border-[var(--ink)] bg-[var(--accent-wash)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--ink)]">
              MEMBER 2 · DOOR SWITCH & BUZZER
            </span>
            <h1 className="font-display mt-2 text-3xl font-black tracking-[-0.03em] sm:text-4xl">
              DOOR {telemetry.doorState}
            </h1>
            <p className="mt-1 text-sm text-[var(--ink-soft)]">
              Door contact monitoring, ajar timer, & forced-entry intrusion detection.
            </p>
          </div>

          {countdown !== null ? (
            <span className="font-mono-ui rounded-brutal shadow-brutal-sm animate-pulse border-2 border-[var(--ink)] bg-[var(--warning)] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#241725]">
              ALARM IN ~{countdown}s
            </span>
          ) : (
            telemetry.alarmActive && (
              <span className="font-mono-ui rounded-brutal shadow-brutal-sm animate-pulse border-2 border-[var(--ink)] bg-[var(--danger)] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#FAF5E8]">
                BUZZER SOUNDING
              </span>
            )
          )}
        </div>

        {/* 2. Second Row: 3-Column Status & Alarm System Toggle */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div
            className={cn(
              'rounded-brutal border-2 border-[var(--ink)] p-4',
              telemetry.alarmActive
                ? 'bg-[var(--danger)] text-[#FAF5E8]'
                : 'bg-[var(--shade)]',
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
              ) : alarmEnabled ? (
                <ShieldCheck className="h-5 w-5 text-[var(--accent)]" />
              ) : (
                <ShieldOff className="h-5 w-5 text-[var(--muted)]" />
              )}
              {alarmLabel(telemetry)}
            </p>
          </div>

          <div className="rounded-brutal border-2 border-[var(--ink)] bg-[var(--shade)] p-4">
            <span className="font-mono-ui text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
              BUZZER STATE
            </span>
            <p className="font-display mt-1 text-lg font-bold">
              {telemetry.alarmActive ? 'PULSING ALARM' : 'STANDBY (QUIET)'}
            </p>
          </div>

          <div className="rounded-brutal flex items-center justify-between gap-3 border-2 border-[var(--ink)] bg-[var(--shade)] p-4">
            <div>
              <span className="font-mono-ui text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
                ALARM SYSTEM
              </span>
              <p className="font-display mt-1 text-lg font-bold">
                {alarmEnabled ? 'ARMED' : 'DISARMED'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (alarmEnabled) setIsEditingTimeout(false);
                onSendCommand({ alarmSystemEnabled: !alarmEnabled });
              }}
              className={cn(
                'btn-brutal-sm font-mono-ui px-3 py-1.5 text-xs font-bold uppercase tracking-wider',
                alarmEnabled
                  ? 'bg-[var(--sage)] text-[#241725]'
                  : 'bg-[var(--accent)] text-[var(--accent-ink)]',
              )}
            >
              {alarmEnabled ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        {/* 3. Third Row: Ajar Timeout Slider Container */}
        <div className="rounded-brutal flex flex-1 flex-col justify-center border-2 border-[var(--ink)] bg-[var(--shade)] p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Timer className="h-4 w-4 text-[var(--accent)]" />
              <span className="font-mono-ui text-xs font-bold uppercase tracking-wider">
                DOOR-AJAR ALARM AFTER (MIN {minAjarSec}s)
              </span>
            </div>
            <span className="font-mono-ui text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
              {isEditingTimeout ? 'ADJUSTING' : 'LOCKED IN'}
            </span>
          </div>
          <input
            type="range"
            min={minAjarSec}
            max={180}
            step={5}
            disabled={!isEditingTimeout || !alarmEnabled}
            value={displayedTimeout}
            onChange={(e) => setAjarDraft(Number(e.target.value))}
            aria-label="Door-ajar alarm timeout in seconds"
            className="mt-4 w-full accent-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-45"
          />
          <div className="font-mono-ui mt-2 flex justify-between text-[11px] font-bold uppercase text-[var(--muted)]">
            <span>{minAjarSec}s</span>
            <span>90s</span>
            <span>180s</span>
          </div>
        </div>

        {/* 4. Fourth Row: Silence Alarm, Current Timeout, Set/Save Timeout */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <button
            type="button"
            disabled={!telemetry.alarmActive}
            onClick={() => onSendCommand({ command: 'SILENCE_ALARM' })}
            className="btn-brutal-sm font-mono-ui flex h-12 items-center justify-center gap-2 bg-[var(--danger)] px-4 text-xs font-bold uppercase tracking-wider text-[#FAF5E8] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <VolumeX className="h-4 w-4" />
            Silence Alarm
          </button>

          <div className="rounded-brutal flex h-12 items-center justify-between border-2 border-[var(--ink)] bg-[var(--shade)] px-4">
            <span className="font-mono-ui text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
              AJAR TIMEOUT
            </span>
            <span className="font-mono-ui text-base font-bold">
              {displayedTimeout}s
            </span>
          </div>

          <button
            type="button"
            disabled={!alarmEnabled || countdown !== null}
            onClick={handleToggleEditTimeout}
            className={cn(
              'btn-brutal-sm font-mono-ui flex h-12 items-center justify-center gap-2 px-4 text-xs font-bold uppercase tracking-wider disabled:cursor-not-allowed disabled:opacity-50',
              isEditingTimeout
                ? 'bg-[var(--sage)] text-[#241725]'
                : 'bg-[var(--accent-soft)] text-[#241725]',
            )}
          >
            {isEditingTimeout ? (
              <>
                <Check className="h-4 w-4" />
                Save Timeout
              </>
            ) : (
              <>
                <SlidersHorizontal className="h-4 w-4" />
                Set Timeout
              </>
            )}
          </button>
        </div>

        {/* 5. Bottom Row: Door Contact & Alarm Status */}
        <div
          className={cn(
            'rounded-brutal flex flex-wrap items-center justify-between gap-2 border-2 border-[var(--ink)] px-4 py-3 text-[#241725]',
            telemetry.alarmActive
              ? 'bg-[var(--danger)] text-[#FAF5E8]'
              : isClosed
                ? 'bg-[var(--sage)]'
                : 'bg-[var(--warning)]',
          )}
        >
          <span className="font-mono-ui flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
            {isClosed ? (
              <DoorClosed className="h-4 w-4" />
            ) : (
              <DoorOpen className="h-4 w-4" />
            )}
            DOOR CONTACT: {telemetry.doorState}
          </span>
          <span className="font-mono-ui text-xs font-bold uppercase tracking-wider">
            ALARM: {telemetry.alarmActive ? 'ACTIVE' : alarmEnabled ? 'IDLE' : 'OFF'}
          </span>
        </div>
      </div>
    </section>
  );
}
