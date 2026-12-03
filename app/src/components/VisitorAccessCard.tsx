import { BellRing, Check, Monitor, VolumeX, X } from 'lucide-react';
import { cn } from '../lib/utils';
import type { CommandPayload, TelemetryPayload } from '../types/door';

interface VisitorAccessCardProps {
  telemetry: TelemetryPayload;
  visitorPromptActive: boolean;
  onDismissVisitor: () => void;
  onSendCommand: (payload: CommandPayload) => void;
}

export function VisitorAccessCard({
  telemetry,
  visitorPromptActive,
  onDismissVisitor,
  onSendCommand,
}: VisitorAccessCardProps) {
  const oledLine1 = visitorPromptActive
    ? 'VISITOR AT DOOR'
    : `State: ${telemetry.lockState}`;
  const oledLine2 = visitorPromptActive
    ? telemetry.guestModeActive
      ? 'Guest Mode: Silent'
      : 'Ringing App...'
    : telemetry.lockState === 'LOCKED'
      ? 'System Guarded'
      : 'Welcome Home';

  return (
    <section className="rounded-brutal shadow-brutal flex flex-1 flex-col overflow-hidden border-2 border-[var(--ink)] bg-[var(--paper)]">
      {/* Window Titlebar */}
      <div className="flex items-center justify-between border-b-2 border-[var(--ink)] bg-[var(--ink)] px-4 py-2 text-[var(--canvas)]">
        <span className="font-mono-ui text-[11px] font-bold uppercase tracking-[0.18em]">
          FEATURE 03 · VISITOR & SMART DISPLAY
        </span>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-[2px] border border-[var(--canvas)] bg-[var(--sage)]" />
          <span className="h-2.5 w-2.5 rounded-[2px] border border-[var(--canvas)] bg-[var(--accent-soft)]" />
          <span className="h-2.5 w-2.5 rounded-[2px] border border-[var(--canvas)] bg-[var(--accent)]" />
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-5 p-6">
        {/* 1. Upper Row */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="font-mono-ui rounded-brutal inline-block border-2 border-[var(--ink)] bg-[var(--accent-wash)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--ink)]">
              MEMBER 3 · DOORBELL & SSD1306 OLED
            </span>
            <h1 className="font-display mt-2 text-3xl font-black tracking-[-0.03em] sm:text-4xl">
              {visitorPromptActive ? 'VISITOR AT DOOR' : 'VISITOR ACCESS'}
            </h1>
            <p className="mt-1 text-sm text-[var(--ink-soft)]">
              Approve/deny doorbell requests and mute the chime with Guest Mode.
            </p>
          </div>

          <span
            className={cn(
              'font-mono-ui rounded-brutal shadow-brutal-sm flex items-center gap-1.5 border-2 border-[var(--ink)] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#241725]',
              visitorPromptActive
                ? 'animate-pulse bg-[var(--warning)]'
                : 'bg-[var(--sage)]',
            )}
          >
            <BellRing className="h-3.5 w-3.5" />
            {visitorPromptActive ? 'VISITOR WAITING' : 'STANDBY'}
          </span>
        </div>

        {/* Live Visitor Prompt Banner */}
        {visitorPromptActive && (
          <div className="rounded-brutal shadow-brutal-sm flex items-center gap-3 border-2 border-[var(--ink)] bg-[var(--accent-wash)] p-4">
            <BellRing className="h-5 w-5 animate-pulse text-[var(--accent)]" />
            <div>
              <p className="font-mono-ui text-xs font-bold uppercase tracking-wider">
                DOORBELL RANG · WAITING FOR RESPONSE
              </p>
              <p className="text-xs text-[var(--ink-soft)]">
                Approve to unlock the deadbolt or Deny to keep the door secured.
              </p>
            </div>
          </div>
        )}

        {/* 2. Maximized OLED Display Preview */}
        <div className="rounded-brutal flex flex-1 flex-col justify-between border-2 border-[var(--ink)] bg-[#1E1720] p-6 text-[#B7D0CC]">
          <div className="font-mono-ui flex items-center justify-between text-xs uppercase tracking-widest opacity-80">
            <span className="flex items-center gap-2">
              <Monitor className="h-4 w-4" /> 0.96&quot; OLED PREVIEW
            </span>
            <span>I2C · 0x3C · 128×64</span>
          </div>

          <div className="font-mono-ui my-auto space-y-2 py-4 text-sm sm:text-base">
            <p className="font-bold tracking-wider">== SMART DEADBOLT ==</p>
            <p className="text-lg font-bold text-[#F1E3C4] sm:text-xl">{oledLine1}</p>
            <p className="text-[#AF8EB1]">{oledLine2}</p>
          </div>

          <div className="font-mono-ui flex items-center justify-between border-t border-[#3B2C3D] pt-3 text-[11px] uppercase tracking-wider text-[#AF8EB1]">
            <span>CHIME: {telemetry.guestModeActive ? 'MUTED' : 'ACTIVE'}</span>
            <span>LAST SOURCE: {telemetry.triggerSource}</span>
          </div>
        </div>

        {/* 3. Bottom Action Row */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <button
            type="button"
            disabled={!visitorPromptActive}
            onClick={() => {
              onDismissVisitor();
              onSendCommand({ command: 'UNLOCK' });
            }}
            className="btn-brutal font-display flex h-14 items-center justify-center gap-2 bg-[var(--accent)] px-6 text-base font-bold text-[var(--accent-ink)] hover:bg-[var(--accent-strong)] disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
          >
            <Check className="h-5 w-5" />
            Approve (Unlock)
          </button>
          <button
            type="button"
            disabled={!visitorPromptActive}
            onClick={() => {
              onDismissVisitor();
              onSendCommand({ command: 'LOCK' });
            }}
            className="btn-brutal font-display flex h-14 items-center justify-center gap-2 bg-[var(--paper)] px-6 text-base font-bold text-[var(--ink)] hover:bg-[var(--shade)] disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
          >
            <X className="h-5 w-5" />
            Deny
          </button>
          <button
            type="button"
            onClick={() =>
              onSendCommand({ guestModeActive: !telemetry.guestModeActive })
            }
            className={cn(
              'btn-brutal font-display flex h-14 items-center justify-center gap-2 px-6 text-base font-bold',
              telemetry.guestModeActive
                ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                : 'bg-[var(--accent-soft)] text-[#241725]',
            )}
          >
            {telemetry.guestModeActive ? (
              <VolumeX className="h-5 w-5" />
            ) : (
              <BellRing className="h-5 w-5" />
            )}
            {telemetry.guestModeActive
              ? 'Guest Mode: Muted'
              : 'Guest Mode: Active'}
          </button>
        </div>
      </div>
    </section>
  );
}
