import type { CommandPayload, TelemetryPayload } from '../types/door';

interface LockControlCardProps {
  telemetry: TelemetryPayload;
  onSendCommand: (payload: CommandPayload) => void;
}

export function LockControlCard({
  telemetry,
  onSendCommand,
}: LockControlCardProps) {
  return (
    <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Smart Deadbolt & Auto-Lock</h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Member 1 · SG90 Servo & Manual Override
          </p>
        </div>
        <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1 font-mono text-xs font-semibold">
          {telemetry.lockState}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onSendCommand({ command: 'LOCK' })}
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2 text-sm font-medium"
        >
          Lock
        </button>
        <button
          type="button"
          onClick={() => onSendCommand({ command: 'UNLOCK' })}
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2 text-sm font-medium"
        >
          Unlock
        </button>
      </div>

      <p className="mt-4 text-xs text-[var(--text-secondary)]">
        Auto-Lock Duration: {telemetry.autoLockDurationSec}s (5s–60s slider placeholder)
      </p>
    </section>
  );
}
