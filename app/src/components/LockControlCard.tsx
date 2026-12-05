import { motion } from 'framer-motion';
import { Check, Lock, SlidersHorizontal, Timer, Unlock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '../lib/utils';
import type { CommandPayload, TelemetryPayload } from '../types/door';

interface LockControlCardProps {
  telemetry: TelemetryPayload;
  pendingCommand: 'LOCK' | 'UNLOCK' | null;
  unlockedAt: number | null;
  onSendCommand: (payload: CommandPayload) => void;
}

export function LockControlCard({
  telemetry,
  pendingCommand,
  unlockedAt,
  onSendCommand,
}: LockControlCardProps) {
  const isLocked = telemetry.lockState === 'LOCKED';
  const isCountdownActive =
    !isLocked &&
    telemetry.autoLockEnabled &&
    telemetry.doorState === 'CLOSED' &&
    telemetry.autoLockDurationSec > 0 &&
    unlockedAt !== null;

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [isEditingTimer, setIsEditingTimer] = useState(false);
  const [draftDuration, setDraftDuration] = useState(telemetry.autoLockDurationSec);

  useEffect(() => {
    if (!isCountdownActive) return;

    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 500);

    return () => window.clearInterval(interval);
  }, [isCountdownActive]);

  const countdown =
    isCountdownActive && unlockedAt !== null
      ? Math.max(
          0,
          telemetry.autoLockDurationSec -
            Math.max(0, Math.floor((nowMs - unlockedAt) / 1000)),
        )
      : null;

  const handleToggleEditTimer = () => {
    if (isEditingTimer) {
      onSendCommand({ autoLockDurationSec: draftDuration });
      setIsEditingTimer(false);
    } else {
      setDraftDuration(telemetry.autoLockDurationSec);
      setIsEditingTimer(true);
    }
  };

  const displayedDuration = isEditingTimer
    ? draftDuration
    : telemetry.autoLockDurationSec;

  return (
    <section className="rounded-brutal shadow-brutal flex flex-1 flex-col overflow-hidden border-2 border-[var(--ink)] bg-[var(--paper)]">
      {/* Window Titlebar */}
      <div className="flex items-center justify-between border-b-2 border-[var(--ink)] bg-[var(--ink)] px-4 py-2 text-[var(--canvas)]">
        <span className="font-mono-ui text-[11px] font-bold uppercase tracking-[0.18em]">
          FEATURE 01 · DEADBOLT ENGINE
        </span>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-[2px] border border-[var(--canvas)] bg-[var(--sage)]" />
          <span className="h-2.5 w-2.5 rounded-[2px] border border-[var(--canvas)] bg-[var(--accent-soft)]" />
          <span className="h-2.5 w-2.5 rounded-[2px] border border-[var(--canvas)] bg-[var(--accent)]" />
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-5 p-6">
        {/* Top Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-black tracking-[-0.03em] sm:text-4xl">
              {telemetry.lockState}
            </h1>
            <p className="mt-1 text-sm text-[var(--ink-soft)]">
              Deadbolt actuator state and automated re-lock timer.
            </p>
          </div>

          {countdown !== null ? (
            <span className="font-mono-ui rounded-brutal shadow-brutal-sm animate-pulse border-2 border-[var(--ink)] bg-[var(--accent-wash)] px-3 py-1.5 text-xs font-bold uppercase tracking-wider">
              AUTO-LOCK IN ~{countdown}s
            </span>
          ) : (
            !isLocked &&
            telemetry.autoLockEnabled &&
            telemetry.doorState === 'OPEN' && (
              <span className="font-mono-ui rounded-brutal shadow-brutal-sm border-2 border-[var(--ink)] bg-[var(--warning)] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#241725]">
                AUTO-LOCK PAUSED (DOOR OPEN)
              </span>
            )
          )}
        </div>

        {/* Split Two-Column Controls */}
        <div className="grid flex-1 grid-cols-1 gap-5 lg:grid-cols-12">
          {/* LEFT: Auto-Lock Timer Controls */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-6">
            {/* Timer Slider Container */}
            <div className="rounded-brutal flex flex-1 flex-col justify-center border-2 border-[var(--ink)] bg-[var(--shade)] p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Timer className="h-4 w-4 text-[var(--accent)]" />
                  <span className="font-mono-ui text-xs font-bold uppercase tracking-wider">
                    AUTO-LOCK DURATION SLIDER
                  </span>
                </div>
                <span className="font-mono-ui text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
                  {isEditingTimer
                    ? 'ADJUSTING'
                    : isCountdownActive
                      ? 'COUNTING DOWN'
                      : 'LOCKED IN'}
                </span>
              </div>

              <input
                type="range"
                min={5}
                max={60}
                step={5}
                disabled={!isEditingTimer || !telemetry.autoLockEnabled}
                value={displayedDuration}
                onChange={(e) => setDraftDuration(Number(e.target.value))}
                aria-label="Auto-lock duration in seconds"
                className="mt-5 w-full accent-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-45"
              />
              <div className="font-mono-ui mt-2 flex justify-between text-[11px] font-bold uppercase text-[var(--muted)]">
                <span>5s</span>
                <span>30s</span>
                <span>60s</span>
              </div>
            </div>

            {/* Current Timer + Enable/Disable + Set Timer */}
            <div className="rounded-brutal flex items-center justify-between border-2 border-[var(--ink)] bg-[var(--shade)] px-4 py-3">
              <span className="font-mono-ui text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                CURRENT TIMER
              </span>
              <span className="font-display text-2xl font-black">
                {displayedDuration}s
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  if (telemetry.autoLockEnabled) setIsEditingTimer(false);
                  onSendCommand({ autoLockEnabled: !telemetry.autoLockEnabled });
                }}
                className={cn(
                  'btn-brutal-sm font-mono-ui flex h-12 items-center justify-center gap-2 px-4 text-xs font-bold uppercase tracking-wider',
                  telemetry.autoLockEnabled
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'bg-[var(--paper)] text-[var(--ink)] hover:bg-[var(--shade)]',
                )}
              >
                Auto-Lock: {telemetry.autoLockEnabled ? 'ON' : 'OFF'}
              </button>

              <button
                type="button"
                disabled={!telemetry.autoLockEnabled || isCountdownActive}
                onClick={handleToggleEditTimer}
                className={cn(
                  'btn-brutal-sm font-mono-ui flex h-12 items-center justify-center gap-2 px-4 text-xs font-bold uppercase tracking-wider disabled:cursor-not-allowed disabled:opacity-50',
                  isEditingTimer
                    ? 'bg-[var(--sage)] text-[#241725]'
                    : 'bg-[var(--accent-soft)] text-[#241725]',
                )}
              >
                {isEditingTimer ? (
                  <>
                    <Check className="h-4 w-4" />
                    Save Timer
                  </>
                ) : (
                  <>
                    <SlidersHorizontal className="h-4 w-4" />
                    Set Timer
                  </>
                )}
              </button>
            </div>
          </div>

          {/* RIGHT: Interactive Visual Lock Icon + Lock/Unlock Buttons */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-6">
            <button
              type="button"
              disabled={pendingCommand !== null}
              onClick={() =>
                onSendCommand({ command: isLocked ? 'UNLOCK' : 'LOCK' })
              }
              className={cn(
                'btn-brutal flex flex-1 flex-col items-center justify-center gap-4 p-6 text-[#241725] disabled:cursor-wait disabled:opacity-80',
                pendingCommand !== null
                  ? 'bg-[var(--shade)] text-[var(--ink)]'
                  : isLocked
                    ? 'bg-[var(--sage)]'
                    : 'bg-[var(--warning)]',
              )}
            >
              <motion.div
                key={telemetry.lockState}
                initial={{ scale: 0.85, rotate: isLocked ? -12 : 12 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                className="rounded-brutal shadow-brutal-sm flex h-24 w-24 items-center justify-center border-2 border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)] sm:h-28 sm:w-28"
              >
                {isLocked ? (
                  <Lock className="h-12 w-12 sm:h-14 sm:w-14" />
                ) : (
                  <Unlock className="h-12 w-12 sm:h-14 sm:w-14" />
                )}
              </motion.div>

              <div className="text-center">
                <p className="font-display text-2xl font-black uppercase tracking-tight">
                  {pendingCommand === 'LOCK'
                    ? 'LOCKING...'
                    : pendingCommand === 'UNLOCK'
                      ? 'UNLOCKING...'
                      : isLocked
                        ? 'DEADBOLT ENGAGED'
                        : 'DEADBOLT RETRACTED'}
                </p>
                <p className="font-mono-ui mt-1 text-[11px] font-bold uppercase tracking-wider opacity-80">
                  {pendingCommand !== null
                    ? 'WAITING FOR ESP32...'
                    : isLocked
                      ? 'TAP ICON TO UNLOCK (0°)'
                      : 'TAP ICON TO LOCK (90°)'}
                </p>
              </div>
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={isLocked || pendingCommand !== null}
                onClick={() => onSendCommand({ command: 'LOCK' })}
                className={cn(
                  'font-display rounded-brutal flex h-14 items-center justify-center gap-2 border-2 border-[var(--ink)] px-4 text-sm font-bold transition-all sm:text-base',
                  isLocked
                    ? 'cursor-not-allowed bg-[var(--sage)] text-[#241725] opacity-90 shadow-none'
                    : pendingCommand !== null
                      ? 'cursor-wait bg-[var(--shade)] text-[var(--ink-soft)] opacity-75 shadow-none'
                      : 'btn-brutal bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-strong)]',
                )}
              >
                <Lock className="h-4 w-4 sm:h-5 sm:w-5" />
                {pendingCommand === 'LOCK'
                  ? 'Locking...'
                  : isLocked
                    ? 'Locked'
                    : 'Lock'}
              </button>
              <button
                type="button"
                disabled={!isLocked || pendingCommand !== null}
                onClick={() => onSendCommand({ command: 'UNLOCK' })}
                className={cn(
                  'font-display rounded-brutal flex h-14 items-center justify-center gap-2 border-2 border-[var(--ink)] px-4 text-sm font-bold text-[#241725] transition-all sm:text-base',
                  !isLocked
                    ? 'cursor-not-allowed bg-[var(--warning)] opacity-90 shadow-none'
                    : pendingCommand !== null
                      ? 'cursor-wait bg-[var(--shade)] text-[var(--ink-soft)] opacity-75 shadow-none'
                      : 'btn-brutal bg-[var(--accent-soft)]',
                )}
              >
                <Unlock className="h-4 w-4 sm:h-5 sm:w-5" />
                {pendingCommand === 'UNLOCK'
                  ? 'Unlocking...'
                  : !isLocked
                    ? 'Unlocked'
                    : 'Unlock'}
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Status Bar */}
        <div
          className={cn(
            'rounded-brutal flex flex-wrap items-center justify-between gap-2 border-2 border-[var(--ink)] px-4 py-3 text-[#241725]',
            isLocked ? 'bg-[var(--sage)]' : 'bg-[var(--warning)]',
          )}
        >
          <span className="font-mono-ui flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
            {isLocked ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
            SERVO POSITION: {isLocked ? '90° ENGAGED' : '0° RETRACTED'}
          </span>
          <span className="font-mono-ui text-xs font-bold uppercase tracking-wider">
            STATUS: {telemetry.lockState}
          </span>
        </div>
      </div>
    </section>
  );
}
