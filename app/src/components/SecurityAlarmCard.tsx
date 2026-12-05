import { motion } from 'framer-motion';
import {
  Check,
  ShieldCheck,
  ShieldOff,
  Siren,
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

      <div className="grid flex-1 grid-cols-1 gap-6 p-6 lg:grid-cols-12">
        {/* LEFT: Header + Telemetry Strip + Ajar Timeout Card + Countdown + Controls */}
        <div className="flex flex-col gap-3 lg:col-span-6">
          {/* Header & Subheader */}
          <div>
            <h2 className="font-display text-3xl font-black tracking-[-0.03em] sm:text-4xl">
              {alarmLabel(telemetry)}
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Door contact monitoring, ajar timer, & forced-entry intrusion detection.
            </p>
          </div>

          {/* Buzzer, Door & Lock Telemetry Strip */}
          <div className="grid grid-cols-3 gap-3">
            <div
              className={cn(
                'rounded-brutal flex h-14 items-center justify-between border-2 border-[var(--ink)] px-3.5',
                telemetry.alarmActive
                  ? 'animate-pulse bg-[var(--danger)] text-[#FAF5E8]'
                  : 'bg-[var(--shade)]',
              )}
            >
              <span
                className={cn(
                  'font-mono-ui text-[11px] font-bold uppercase tracking-wider',
                  telemetry.alarmActive ? 'text-[#FAF5E8]' : 'text-[var(--muted)]',
                )}
              >
                BUZZER
              </span>
              <span className="font-display text-sm font-black uppercase sm:text-base">
                {telemetry.alarmActive ? 'RINGING' : 'QUIET'}
              </span>
            </div>

            <div
              className={cn(
                'rounded-brutal flex h-14 items-center justify-between border-2 border-[var(--ink)] px-3.5 text-[#241725]',
                isClosed ? 'bg-[var(--sage)]' : 'bg-[var(--warning)]',
              )}
            >
              <span className="font-mono-ui text-[11px] font-bold uppercase tracking-wider opacity-80">
                DOOR
              </span>
              <span className="font-display text-sm font-black uppercase sm:text-base">
                {telemetry.doorState}
              </span>
            </div>

            <div
              className={cn(
                'rounded-brutal flex h-14 items-center justify-between border-2 border-[var(--ink)] px-3.5 text-[#241725]',
                telemetry.lockState === 'LOCKED'
                  ? 'bg-[var(--sage)]'
                  : 'bg-[var(--warning)]',
              )}
            >
              <span className="font-mono-ui text-[11px] font-bold uppercase tracking-wider opacity-80">
                LOCK
              </span>
              <span className="font-display text-sm font-black uppercase sm:text-base">
                {telemetry.lockState}
              </span>
            </div>
          </div>

          {/* Ajar Timeout Slider Container */}
          <div className="rounded-brutal flex flex-1 flex-col justify-between gap-3 border-2 border-[var(--ink)] bg-[var(--shade)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Timer className="h-4 w-4 text-[var(--accent)]" />
                <span className="font-mono-ui text-xs font-bold uppercase tracking-wider">
                  DOOR-AJAR TIMEOUT (MIN {minAjarSec}s)
                </span>
              </div>
              <span className="font-mono-ui rounded-brutal border border-[var(--ink)] bg-[var(--paper)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--ink)]">
                {!alarmEnabled
                  ? 'DISABLED'
                  : isEditingTimeout
                    ? 'ADJUSTING'
                    : 'LOCKED IN'}
              </span>
            </div>

            <div>
              <input
                type="range"
                min={minAjarSec}
                max={180}
                step={5}
                disabled={!isEditingTimeout || !alarmEnabled}
                value={displayedTimeout}
                onChange={(e) => setAjarDraft(Number(e.target.value))}
                aria-label="Door-ajar alarm timeout in seconds"
                className="w-full accent-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-45"
              />
              <div className="font-mono-ui mt-1.5 flex justify-between text-[11px] font-bold uppercase text-[var(--muted)]">
                <span>{minAjarSec}s</span>
                <span>90s</span>
                <span>180s</span>
              </div>
            </div>

            {/* Quick Presets */}
            <div className="grid grid-cols-5 gap-2">
              {[30, 60, 90, 120, 180].map((sec) => {
                const isSelected = displayedTimeout === sec;
                const belowMin = sec < minAjarSec;
                return (
                  <button
                    key={sec}
                    type="button"
                    disabled={!isEditingTimeout || !alarmEnabled || belowMin}
                    onClick={() => setAjarDraft(sec)}
                    className={cn(
                      'font-mono-ui rounded-brutal h-9 border-2 border-[var(--ink)] text-xs font-bold transition-all disabled:cursor-not-allowed disabled:opacity-50',
                      isSelected
                        ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                        : 'bg-[var(--paper)] text-[var(--ink)] hover:bg-[var(--canvas)]',
                    )}
                  >
                    {sec}s
                  </button>
                );
              })}
            </div>

            <p className="font-mono-ui text-[11px] leading-relaxed text-[var(--muted)]">
              {!alarmEnabled
                ? 'Alarm system is disarmed. Door-ajar and forced-entry alerts are paused.'
                : telemetry.alarmActive
                  ? 'Alarm is sounding. Click the alarm icon or Silence Alarm button to mute.'
                  : !isClosed
                    ? 'Door is currently open. Buzzer triggers once the ajar timeout expires.'
                    : 'Monitors door contact for forced entry and prolonged open-door events.'}
            </p>
          </div>

          {/* Ajar Timeout | Alarm Countdown */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-brutal flex h-14 items-center justify-between border-2 border-[var(--ink)] bg-[var(--shade)] px-4">
              <span className="font-mono-ui text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                AJAR TIMEOUT
              </span>
              <span className="font-display text-xl font-black">
                {displayedTimeout}s
              </span>
            </div>

            <div
              className={cn(
                'rounded-brutal flex h-14 items-center justify-between border-2 border-[var(--ink)] px-4',
                telemetry.alarmActive
                  ? 'animate-pulse bg-[var(--danger)] text-[#FAF5E8]'
                  : countdown !== null
                    ? 'animate-pulse bg-[var(--warning)] text-[#241725]'
                    : 'bg-[var(--shade)]',
              )}
            >
              <span
                className={cn(
                  'font-mono-ui text-xs font-bold uppercase tracking-wider',
                  telemetry.alarmActive
                    ? 'text-[#FAF5E8]'
                    : countdown !== null
                      ? 'text-[#241725]'
                      : 'text-[var(--muted)]',
                )}
              >
                ALARM IN
              </span>
              <span className="font-display text-xl font-black">
                {telemetry.alarmActive
                  ? 'ACTIVE'
                  : countdown !== null
                    ? `${countdown}s`
                    : !alarmEnabled
                      ? 'OFF'
                      : 'READY'}
              </span>
            </div>
          </div>

          {/* Alarm System ON/OFF | Set Timeout */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                if (alarmEnabled) setIsEditingTimeout(false);
                onSendCommand({ alarmSystemEnabled: !alarmEnabled });
              }}
              className={cn(
                'font-display rounded-brutal btn-brutal flex h-14 items-center justify-center gap-2 border-2 border-[var(--ink)] px-4 text-sm font-bold transition-all sm:text-base',
                alarmEnabled
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-strong)]'
                  : 'bg-[var(--paper)] text-[var(--ink)] hover:bg-[var(--shade)]',
              )}
            >
              Alarm System: {alarmEnabled ? 'ON' : 'OFF'}
            </button>

            <button
              type="button"
              disabled={!alarmEnabled || countdown !== null}
              onClick={handleToggleEditTimeout}
              className={cn(
                'font-display rounded-brutal btn-brutal flex h-14 items-center justify-center gap-2 border-2 border-[var(--ink)] px-4 text-sm font-bold text-[#241725] transition-all disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none sm:text-base',
                isEditingTimeout
                  ? 'bg-[var(--sage)]'
                  : 'bg-[var(--accent-soft)]',
              )}
            >
              {isEditingTimeout ? (
                <>
                  <Check className="h-4 w-4 sm:h-5 sm:w-5" />
                  Save Timeout
                </>
              ) : (
                <>
                  <SlidersHorizontal className="h-4 w-4 sm:h-5 sm:w-5" />
                  Set Timeout
                </>
              )}
            </button>
          </div>
        </div>

        {/* RIGHT: Massive Floating Alarm Icon + Silence Alarm Button */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-6">
          <motion.button
            type="button"
            aria-label={telemetry.alarmActive ? 'Silence Alarm' : 'Alarm Quiet'}
            disabled={!telemetry.alarmActive}
            whileHover={telemetry.alarmActive ? { scale: 1.05 } : undefined}
            whileTap={telemetry.alarmActive ? { scale: 0.94 } : undefined}
            onClick={() => onSendCommand({ command: 'SILENCE_ALARM' })}
            className="flex flex-1 cursor-pointer items-center justify-center border-0 bg-transparent p-4 focus:outline-none disabled:cursor-default"
          >
            <motion.div
              key={telemetry.alarmActive ? 'ringing' : 'off'}
              initial={{ scale: 0.88, opacity: 0.7 }}
              animate={
                telemetry.alarmActive
                  ? {
                      scale: [1, 1.04, 1],
                      rotate: [0, -6, 6, -4, 4, 0],
                      opacity: 1,
                    }
                  : { scale: 1, rotate: 0, opacity: 1 }
              }
              transition={
                telemetry.alarmActive
                  ? { duration: 0.7, repeat: Infinity, repeatDelay: 0.3 }
                  : { type: 'spring', stiffness: 300, damping: 22 }
              }
            >
              {telemetry.alarmActive ? (
                <Siren className="h-44 w-44 stroke-[1.75] text-[var(--danger)] sm:h-56 sm:w-56" />
              ) : alarmEnabled ? (
                <ShieldCheck className="h-44 w-44 stroke-[1.75] text-[var(--sage)] sm:h-56 sm:w-56" />
              ) : (
                <ShieldOff className="h-44 w-44 stroke-[1.75] text-[var(--muted)] sm:h-56 sm:w-56" />
              )}
            </motion.div>
          </motion.button>

          <button
            type="button"
            disabled={!telemetry.alarmActive}
            onClick={() => onSendCommand({ command: 'SILENCE_ALARM' })}
            className="font-display rounded-brutal btn-brutal flex h-14 w-full items-center justify-center gap-2 border-2 border-[var(--ink)] bg-[var(--danger)] px-4 text-sm font-bold text-[#FAF5E8] transition-all disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none sm:text-base"
          >
            <VolumeX className="h-4 w-4 sm:h-5 sm:w-5" />
            Silence Alarm
          </button>
        </div>
      </div>
    </section>
  );
}
