import type { CommandPayload, TelemetryPayload } from '../types/door';

interface SecurityAlarmCardProps {
  telemetry: TelemetryPayload;
  onSendCommand: (payload: CommandPayload) => void;
}

export function SecurityAlarmCard({
  telemetry,
  onSendCommand,
}: SecurityAlarmCardProps) {
  return (
    <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Door Ajar & Forced-Entry Security</h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Member 2 · MC-38 Reed Switch & Piezo Buzzer
          </p>
        </div>
        <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1 font-mono text-xs font-semibold">
          {telemetry.doorState}
        </span>
      </div>

      <p className="text-sm text-[var(--text-secondary)]">
        Alarm Status: {telemetry.alarmActive ? 'ACTIVE' : 'IDLE'}
      </p>

      <div className="mt-4">
        <button
          type="button"
          onClick={() => onSendCommand({ command: 'SILENCE_ALARM' })}
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2 text-sm font-medium"
        >
          Silence Alarm
        </button>
      </div>
    </section>
  );
}
