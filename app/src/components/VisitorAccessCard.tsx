import type { CommandPayload, TelemetryPayload } from '../types/door';

interface VisitorAccessCardProps {
  telemetry: TelemetryPayload;
  onSendCommand: (payload: CommandPayload) => void;
}

export function VisitorAccessCard({
  telemetry,
  onSendCommand,
}: VisitorAccessCardProps) {
  return (
    <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Visitor Doorbell & Smart Display</h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Member 3 · Outdoor Doorbell & SSD1306 OLED
          </p>
        </div>
        <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium">
          Guest Mode: {telemetry.guestModeActive ? 'ON' : 'OFF'}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onSendCommand({ command: 'UNLOCK' })}
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2 text-sm font-medium"
        >
          Approve (Unlock)
        </button>
        <button
          type="button"
          onClick={() =>
            onSendCommand({ guestModeActive: !telemetry.guestModeActive })
          }
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2 text-sm font-medium"
        >
          Toggle Guest Mode
        </button>
      </div>
    </section>
  );
}
