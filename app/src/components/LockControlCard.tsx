import { Check, Lock, SlidersHorizontal, Timer, Unlock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '../lib/utils';
import type { CommandPayload, TelemetryPayload } from '../types/door';

interface LockControlCardProps {
  telemetry: TelemetryPayload;
  pendingCommand: 'LOCK' | 'UNLOCK' | null;
  onSendCommand: (payload: CommandPayload) => void;
}

export function LockControlCard({
  telemetry,
  pendingCommand,
  onSendCommand,
}: LockControlCardProps) {
  const isLocked = telemetry.lockState === 'LOCKED';
  const isCountdownActive =
    !isLocked &&
    telemetry.autoLockEnabled &&
    telemetry.doorState === 'CLOSED' &&
    telemetry.autoLockDurationSec > 0;

  const [elapsedSec, setElapsedSec] = useState(0);
  const [isEditingTimer, setIsEditingTimer] = useState(false);
  const [draftDuration, setDraftDuration] = useState(telemetry.autoLockDurationSec);

  useEffect(() => {
    if (!isCountdownActive) return;

    const startedAt = Date.now();
    const interval = window.setInterval(() => {
      const nextElapsed = Math.floor((Date.now() - startedAt) / 1000);
      setElapsedSec(nextElapsed);
      if (nextElapsed >= telemetry.autoLockDurationSec) {
        window.clearInterval(interval);
      }
    }, 500);

    return () => {
      window.clearInterval(interval);
      setElapsedSec(0);
    };
  }, [isCountdownActive, telemetry.autoLockDurationSec]);

  const countdown = isCountdownActive
    ? Math.max(0, telemetry.autoLockDurationSec - elapsedSec)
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
        {/* 1. Upper Row: Header & Hero State */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="font-mono-ui rounded-brutal inline-block border-2 border-[var(--ink)] bg-[var(--accent-wash)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--ink)]">
              MEMBER 1 · SG90 SERVO
            </span>
            <h1 className="font-display mt-2 text-3xl font-black tracking-[-0.03em] sm:text-4xl">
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

        {/* 2. Second Row: Lock / Unlock (one selected & non-clickable at a time) */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            disabled={isLocked || pendingCommand !== null}
            onClick={() => onSendCommand({ command: 'LOCK' })}
            className={cn(
              'font-display rounded-brutal flex h-16 items-center justify-center gap-2 border-2 border-[var(--ink)] px-6 text-base font-bold transition-all',
              isLocked
                ? 'cursor-not-allowed bg-[var(--sage)] text-[#241725] opacity-90 shadow-none'
                : pendingCommand !== null
                  ? 'cursor-wait bg-[var(--shade)] text-[var(--ink-soft)] opacity-75 shadow-none'
                  : 'btn-brutal bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-strong)]',
            )}
          >
            <Lock className="h-5 w-5" />
            {pendingCommand === 'LOCK'
              ? 'Locking...'
              : isLocked
                ? 'Locked (Active)'
                : 'Lock Deadbolt'}
          </button>
          <button
            type="button"
            disabled={!isLocked || pendingCommand !== null}
            onClick={() => onSendCommand({ command: 'UNLOCK' })}
            className={cn(
              'font-display rounded-brutal flex h-16 items-center justify-center gap-2 border-2 border-[var(--ink)] px-6 text-base font-bold text-[#241725] transition-all',
              !isLocked
                ? 'cursor-not-allowed bg-[var(--warning)] opacity-90 shadow-none'
                : pendingCommand !== null
                  ? 'cursor-wait bg-[var(--shade)] text-[var(--ink-soft)] opacity-75 shadow-none'
                  : 'btn-brutal bg-[var(--accent-soft)]',
            )}
          >
            <Unlock className="h-5 w-5" />
            {pendingCommand === 'UNLOCK'
              ? 'Unlocking...'
              : !isLocked
                ? 'Unlocked (Active)'
                : 'Unlock Deadbolt'}
          </button>
        </div>

        {/* 3. Third Row: Timer Slider Container */}
        <div className="rounded-brutal flex flex-1 flex-col justify-center border-2 border-[var(--ink)] bg-[var(--shade)] p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Timer className="h-4 w-4 text-[var(--accent)]" />
              <span className="font-mono-ui text-xs font-bold uppercase tracking-wider">
                AUTO-LOCK DURATION SLIDER
              </span>
            </div>
            <span className="font-mono-ui text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
              {isEditingTimer ? 'ADJUSTING' : isCountdownActive ? 'COUNTING DOWN' : 'LOCKED IN'}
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
            className="mt-4 w-full accent-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-45"
          />
          <div className="font-mono-ui mt-2 flex justify-between text-[11px] font-bold uppercase text-[var(--muted)]">
            <span>5s</span>
            <span>30s</span>
            <span>60s</span>
          </div>
        </div>

        {/* 4. Fourth Row: Enable/Disable, Current Timer, and Set/Save Timer Button */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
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
            Auto-Lock: {telemetry.autoLockEnabled ? 'ENABLED' : 'DISABLED'}
          </button>

          <div className="rounded-brutal flex h-12 items-center justify-between border-2 border-[var(--ink)] bg-[var(--shade)] px-4">
            <span className="font-mono-ui text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
              CURRENT TIMER
            </span>
            <span className="font-mono-ui text-base font-bold">
              {displayedDuration}s
            </span>
          </div>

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

        {/* 5. Bottom Row: Current Degree & Status */}
        <div
          className={cn(
            'rounded-brutal flex flex-wrap items-center justify-between gap-2 border-2 border-[var(--ink)] px-4 py-3 text-[#241725]',
            isLocked ? 'bg-[var(--sage)]' : 'bg-[var(--warning)]',
          )}
        >
          <span className="font-mono-ui flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
            {isLocked ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
            SERVO POSITION: {isLocked ? '0° ENGAGED' : '90° RETRACTED'}
          </span>
          <span className="font-mono-ui text-xs font-bold uppercase tracking-wider">
            STATUS: {telemetry.lockState}
          </span>
        </div>
      </div>
    </section>
  );
}
