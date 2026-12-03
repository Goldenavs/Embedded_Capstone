import { Lock, Timer, Unlock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '../lib/utils';
import type { CommandPayload, TelemetryPayload } from '../types/door';

interface LockControlCardProps {
  telemetry: TelemetryPayload;
  onSendCommand: (payload: CommandPayload) => void;
}

export function LockControlCard({
  telemetry,
  onSendCommand,
}: LockControlCardProps) {
  const isLocked = telemetry.lockState === 'LOCKED';
  const isCountdownActive =
    !isLocked &&
    telemetry.autoLockEnabled &&
    telemetry.doorState === 'CLOSED' &&
    telemetry.autoLockDurationSec > 0;

  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    if (!isCountdownActive) return;

    const startedAt = Date.now();
    const interval = window.setInterval(() => {
      const nextElapsed = Math.floor((Date.now() - startedAt) / 1000);
      setElapsedSec(nextElapsed);
      if (nextElapsed >= telemetry.autoLockDurationSec) {
        window.clearInterval(interval);
        onSendCommand({ command: 'LOCK' });
      }
    }, 500);

    return () => {
      window.clearInterval(interval);
      setElapsedSec(0);
    };
  }, [isCountdownActive, telemetry.autoLockDurationSec, onSendCommand]);

  const countdown = isCountdownActive
    ? Math.max(0, telemetry.autoLockDurationSec - elapsedSec)
    : null;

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

      <div className="space-y-6 p-6">
        {/* Header & Hero State */}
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

          <div className="flex flex-col items-end gap-2">
            <span
              className={cn(
                'font-mono-ui rounded-brutal shadow-brutal-sm flex items-center gap-1.5 border-2 border-[var(--ink)] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#241725]',
                isLocked ? 'bg-[var(--sage)]' : 'bg-[var(--warning)]',
              )}
            >
              {isLocked ? (
                <Lock className="h-3.5 w-3.5" />
              ) : (
                <Unlock className="h-3.5 w-3.5" />
              )}
              {isLocked ? '0° ENGAGED' : '90° RETRACTED'}
            </span>
            {countdown !== null && (
              <span className="font-mono-ui rounded-brutal border-2 border-[var(--ink)] bg-[var(--accent-wash)] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider">
                AUTO-LOCK IN {countdown}s
              </span>
            )}
          </div>
        </div>

        {/* 3D Primary Action Buttons */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            disabled={isLocked}
            onClick={() => onSendCommand({ command: 'LOCK' })}
            className={cn(
              'btn-brutal font-display flex h-14 items-center justify-center gap-2 px-6 text-base font-bold',
              isLocked
                ? 'cursor-not-allowed bg-[var(--sage)] text-[#241725] opacity-80'
                : 'bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-strong)]',
            )}
          >
            <Lock className="h-5 w-5" />
            {isLocked ? 'Deadbolt Locked' : 'Lock Deadbolt'}
          </button>
          <button
            type="button"
            disabled={!isLocked}
            onClick={() => onSendCommand({ command: 'UNLOCK' })}
            className={cn(
              'btn-brutal font-display flex h-14 items-center justify-center gap-2 px-6 text-base font-bold text-[#241725]',
              !isLocked
                ? 'cursor-not-allowed bg-[var(--warning)] opacity-85'
                : 'bg-[var(--accent-soft)]',
            )}
          >
            <Unlock className="h-5 w-5" />
            {!isLocked ? 'Deadbolt Unlocked' : 'Unlock Deadbolt'}
          </button>
        </div>

        {/* Auto-Lock Toggle & Timer Slider */}
        <div className="rounded-brutal border-2 border-[var(--ink)] bg-[var(--shade)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Timer className="h-4 w-4 text-[var(--accent)]" />
              <span className="font-mono-ui text-xs font-bold uppercase tracking-wider">
                AUTO-LOCK TIMER
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onSendCommand({
                    autoLockEnabled: !telemetry.autoLockEnabled,
                  })
                }
                className={cn(
                  'btn-brutal-sm font-mono-ui px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider',
                  telemetry.autoLockEnabled
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'bg-[var(--paper)] text-[var(--ink)]',
                )}
              >
                {telemetry.autoLockEnabled ? 'ENABLED' : 'DISABLED'}
              </button>
              <span className="font-mono-ui rounded border-2 border-[var(--ink)] bg-[var(--paper)] px-2 py-0.5 text-xs font-bold">
                {telemetry.autoLockDurationSec}s
              </span>
            </div>
          </div>

          <input
            type="range"
            min={5}
            max={60}
            step={5}
            disabled={!telemetry.autoLockEnabled}
            value={telemetry.autoLockDurationSec}
            onChange={(e) =>
              onSendCommand({ autoLockDurationSec: Number(e.target.value) })
            }
            className="mt-3 w-full accent-[var(--accent)] disabled:opacity-40"
          />
          <div className="font-mono-ui mt-1 flex justify-between text-[10px] font-bold uppercase text-[var(--muted)]">
            <span>5s</span>
            <span>30s</span>
            <span>60s</span>
          </div>
        </div>
      </div>
    </section>
  );
}
