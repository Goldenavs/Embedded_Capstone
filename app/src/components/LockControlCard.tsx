import { motion } from 'framer-motion';
import { Check, Lock, SlidersHorizontal, Timer, Unlock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '../lib/utils';
import type { CommandPayload, TelemetryPayload } from '../types/door';

interface LockControlCardProps {
  telemetry: TelemetryPayload;
  pendingCommand: 'LOCK' | 'UNLOCK' | null;
  unlockedAt: number | null;
  isDark: boolean;
  onSendCommand: (payload: CommandPayload) => void;
}

export function LockControlCard({
  telemetry,
  pendingCommand,
  unlockedAt,
  isDark,
  onSendCommand,
}: LockControlCardProps) {
  const isLocked = telemetry.lockState === 'LOCKED';
  const lockLabel = isLocked ? 'Locked' : 'Unlocked';
  const doorLabel = telemetry.doorState === 'OPEN' ? 'Open' : 'Closed';
  const themeLabel = isDark ? 'Dark' : 'Light';
  const stateImageSrc = `/States/${lockLabel}-${doorLabel}-${themeLabel}.png`;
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

      <div className="grid flex-1 grid-cols-1 gap-6 p-6 lg:grid-cols-12">
        {/* LEFT: Header + Telemetry Strip + Auto-Lock Card + Timer/Countdown + Controls */}
        <div className="flex flex-col gap-3 lg:col-span-6">
          {/* Header & Subheader */}
          <div>
            <h2 className="font-display text-3xl font-black tracking-[-0.03em] sm:text-4xl">
              {telemetry.lockState}
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Deadbolt actuator state and automated re-lock timer.
            </p>
          </div>

          {/* Servo Angle, Door Status & Lock Status */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-brutal flex h-14 items-center justify-between border-2 border-[var(--ink)] bg-[var(--shade)] px-3.5">
              <span className="font-mono-ui text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
                SERVO
              </span>
              <span className="font-display text-base font-black sm:text-lg">
                {isLocked ? '90°' : '0°'}
              </span>
            </div>

            <div
              className={cn(
                'rounded-brutal flex h-14 items-center justify-between border-2 border-[var(--ink)] px-3.5 text-[#241725]',
                telemetry.doorState === 'CLOSED'
                  ? 'bg-[var(--sage)]'
                  : 'bg-[var(--warning)]',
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
                isLocked ? 'bg-[var(--sage)]' : 'bg-[var(--warning)]',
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

          {/* Timer Slider Container */}
          <div className="rounded-brutal flex flex-1 flex-col justify-between gap-3 border-2 border-[var(--ink)] bg-[var(--shade)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Timer className="h-4 w-4 text-[var(--accent)]" />
                <span className="font-mono-ui text-xs font-bold uppercase tracking-wider">
                  AUTO-LOCK DURATION
                </span>
              </div>
              <span className="font-mono-ui rounded-brutal border border-[var(--ink)] bg-[var(--paper)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--ink)]">
                {!telemetry.autoLockEnabled
                  ? 'DISABLED'
                  : isEditingTimer
                    ? 'ADJUSTING'
                    : 'LOCKED IN'}
              </span>
            </div>

            <div>
              <input
                type="range"
                min={5}
                max={60}
                step={5}
                disabled={!isEditingTimer || !telemetry.autoLockEnabled}
                value={displayedDuration}
                onChange={(e) => setDraftDuration(Number(e.target.value))}
                aria-label="Auto-lock duration in seconds"
                className="w-full accent-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-45"
              />
              <div className="font-mono-ui mt-1.5 flex justify-between text-[11px] font-bold uppercase text-[var(--muted)]">
                <span>5s</span>
                <span>30s</span>
                <span>60s</span>
              </div>
            </div>

            {/* Quick Presets */}
            <div className="grid grid-cols-5 gap-2">
              {[5, 15, 30, 45, 60].map((sec) => {
                const isSelected = displayedDuration === sec;
                return (
                  <button
                    key={sec}
                    type="button"
                    disabled={!isEditingTimer || !telemetry.autoLockEnabled}
                    onClick={() => setDraftDuration(sec)}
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
              {!telemetry.autoLockEnabled
                ? 'Auto-lock is turned off. Deadbolt stays unlocked until manually locked.'
                : !isLocked && telemetry.doorState === 'OPEN'
                  ? 'Countdown paused while door is open. Re-locks automatically once closed.'
                  : 'Automatically engages deadbolt after the door remains closed and unlocked.'}
            </p>
          </div>

          {/* Current Timer Set | Countdown Timer (same height as buttons) */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-brutal flex h-14 items-center justify-between border-2 border-[var(--ink)] bg-[var(--shade)] px-4">
              <span className="font-mono-ui text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                CURRENT TIMER
              </span>
              <span className="font-display text-xl font-black">
                {displayedDuration}s
              </span>
            </div>

            <div
              className={cn(
                'rounded-brutal flex h-14 items-center justify-between border-2 border-[var(--ink)] px-4',
                countdown !== null
                  ? 'animate-pulse bg-[var(--accent-wash)]'
                  : !isLocked &&
                      telemetry.autoLockEnabled &&
                      telemetry.doorState === 'OPEN'
                    ? 'bg-[var(--warning)] text-[#241725]'
                    : 'bg-[var(--shade)]',
              )}
            >
              <span
                className={cn(
                  'font-mono-ui text-xs font-bold uppercase tracking-wider',
                  !isLocked &&
                    telemetry.autoLockEnabled &&
                    telemetry.doorState === 'OPEN'
                    ? 'text-[#241725]'
                    : 'text-[var(--muted)]',
                )}
              >
                COUNTDOWN
              </span>
              <span className="font-display text-xl font-black">
                {countdown !== null
                  ? `${countdown}s`
                  : !telemetry.autoLockEnabled
                    ? 'OFF'
                    : !isLocked && telemetry.doorState === 'OPEN'
                      ? 'PAUSED'
                      : 'READY'}
              </span>
            </div>
          </div>

          {/* Enable/Disable + Set Timer (matches Lock/Unlock height & grid) */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                if (telemetry.autoLockEnabled) setIsEditingTimer(false);
                onSendCommand({ autoLockEnabled: !telemetry.autoLockEnabled });
              }}
              className={cn(
                'font-display rounded-brutal btn-brutal flex h-14 items-center justify-center gap-2 border-2 border-[var(--ink)] px-4 text-sm font-bold transition-all sm:text-base',
                telemetry.autoLockEnabled
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-strong)]'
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
                'font-display rounded-brutal btn-brutal flex h-14 items-center justify-center gap-2 border-2 border-[var(--ink)] px-4 text-sm font-bold text-[#241725] transition-all disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none sm:text-base',
                isEditingTimer
                  ? 'bg-[var(--sage)]'
                  : 'bg-[var(--accent-soft)]',
              )}
            >
              {isEditingTimer ? (
                <>
                  <Check className="h-4 w-4 sm:h-5 sm:w-5" />
                  Save Timer
                </>
              ) : (
                <>
                  <SlidersHorizontal className="h-4 w-4 sm:h-5 sm:w-5" />
                  Set Timer
                </>
              )}
            </button>
          </div>
        </div>

        {/* RIGHT: Massive Floating Lock/Unlock Icon + Manual Lock/Unlock Buttons */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-6">
          <motion.button
            type="button"
            aria-label={isLocked ? 'Unlock Deadbolt' : 'Lock Deadbolt'}
            disabled={pendingCommand !== null}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.94 }}
            onClick={() =>
              onSendCommand({ command: isLocked ? 'UNLOCK' : 'LOCK' })
            }
            className="flex flex-1 cursor-pointer items-center justify-center border-0 bg-transparent p-4 focus:outline-none disabled:cursor-wait disabled:opacity-60"
          >
            <motion.div
              key={`${lockLabel}-${doorLabel}-${themeLabel}`}
              initial={{ scale: 0.88, opacity: 0.7 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 22 }}
              className={cn(
                'transition-opacity',
                pendingCommand !== null && 'animate-pulse opacity-65',
              )}
            >
              <img
                src={stateImageSrc}
                alt={`${lockLabel} and Door ${doorLabel}`}
                className="h-52 w-52 object-contain select-none sm:h-64 sm:w-64 lg:h-72 lg:w-72"
              />
            </motion.div>
          </motion.button>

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
    </section>
  );
}
