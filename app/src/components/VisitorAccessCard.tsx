import { motion } from 'framer-motion';
import { Bell, BellRing, Check, Monitor, VolumeX, X } from 'lucide-react';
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

      <div className="grid flex-1 grid-cols-1 gap-6 p-6 lg:grid-cols-12">
        {/* LEFT: Header + Notification + OLED Preview (fills gap) + Guest Mode */}
        <div className="flex flex-col gap-4 lg:col-span-6">
          {/* Header & Subheader */}
          <div>
            <h2 className="font-display text-3xl font-black tracking-[-0.03em] sm:text-4xl">
              {visitorPromptActive ? 'VISITOR AT DOOR' : 'VISITOR ACCESS'}
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Approve/deny doorbell requests and mute the chime with Guest Mode.
            </p>
          </div>

          {/* Doorbell Ring Notification */}
          <div
            className={cn(
              'rounded-brutal flex items-center gap-3 border-2 border-[var(--ink)] px-4 py-3',
              visitorPromptActive
                ? 'shadow-brutal-sm bg-[var(--accent-wash)]'
                : 'bg-[var(--shade)]',
            )}
          >
            {visitorPromptActive ? (
              <BellRing className="h-5 w-5 shrink-0 animate-pulse text-[var(--accent)]" />
            ) : (
              <Bell className="h-5 w-5 shrink-0 text-[var(--muted)]" />
            )}
            <div>
              <p className="font-mono-ui text-xs font-bold uppercase tracking-wider">
                {visitorPromptActive
                  ? 'DOORBELL RANG · WAITING FOR RESPONSE'
                  : 'STANDBY · NO ACTIVE DOORBELL RING'}
              </p>
              <p className="text-xs text-[var(--muted)]">
                {visitorPromptActive
                  ? 'Approve to unlock the deadbolt or Deny to keep the door secured.'
                  : 'Notifications appear here when a visitor presses the doorbell.'}
              </p>
            </div>
          </div>

          {/* OLED Display Preview (fills vertical gap) */}
          <div className="rounded-brutal flex flex-1 flex-col justify-between border-2 border-[var(--ink)] bg-[#1E1720] p-5 text-[#B7D0CC]">
            <div className="font-mono-ui flex items-center justify-between text-xs uppercase tracking-widest opacity-80">
              <span className="flex items-center gap-2">
                <Monitor className="h-4 w-4" /> 0.96&quot; OLED PREVIEW
              </span>
              <span>I2C · 0x3C · 128×64</span>
            </div>

            <div className="font-mono-ui my-auto space-y-1.5 py-4 text-sm sm:text-base">
              <p className="font-bold tracking-wider">== SMART DEADBOLT ==</p>
              <p className="text-lg font-bold text-[#F1E3C4] sm:text-xl">
                {oledLine1}
              </p>
              <p className="text-[#AF8EB1]">{oledLine2}</p>
            </div>

            <div className="font-mono-ui flex items-center justify-between border-t border-[#3B2C3D] pt-3 text-[11px] uppercase tracking-wider text-[#AF8EB1]">
              <span>CHIME: {telemetry.guestModeActive ? 'MUTED' : 'ACTIVE'}</span>
              <span>LAST SOURCE: {telemetry.triggerSource}</span>
            </div>
          </div>

          {/* Guest Mode Button (same height as Approve | Deny) */}
          <button
            type="button"
            onClick={() =>
              onSendCommand({ guestModeActive: !telemetry.guestModeActive })
            }
            className={cn(
              'btn-brutal font-display flex h-14 w-full items-center justify-center gap-2 px-6 text-sm font-bold sm:text-base',
              telemetry.guestModeActive
                ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                : 'bg-[var(--accent-soft)] text-[#241725]',
            )}
          >
            {telemetry.guestModeActive ? (
              <VolumeX className="h-4 w-4 sm:h-5 sm:w-5" />
            ) : (
              <BellRing className="h-4 w-4 sm:h-5 sm:w-5" />
            )}
            {telemetry.guestModeActive
              ? 'Guest Mode: Muted'
              : 'Guest Mode: Active'}
          </button>
        </div>

        {/* RIGHT: Massive Floating Doorbell Icon + Approve | Deny */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-6">
          <div className="flex flex-1 items-center justify-center p-4">
            <motion.div
              key={visitorPromptActive ? 'ringing' : 'idle'}
              initial={{ scale: 0.88, opacity: 0.7 }}
              animate={
                visitorPromptActive
                  ? {
                      scale: [1, 1.05, 1],
                      rotate: [0, -8, 8, -5, 5, 0],
                      opacity: 1,
                    }
                  : { scale: 1, rotate: 0, opacity: 1 }
              }
              transition={
                visitorPromptActive
                  ? { duration: 0.7, repeat: Infinity, repeatDelay: 0.3 }
                  : { type: 'spring', stiffness: 300, damping: 22 }
              }
            >
              {visitorPromptActive ? (
                <BellRing className="h-44 w-44 stroke-[1.75] text-[var(--warning)] sm:h-56 sm:w-56" />
              ) : (
                <Bell className="h-44 w-44 stroke-[1.75] text-[var(--muted)] sm:h-56 sm:w-56" />
              )}
            </motion.div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={!visitorPromptActive}
              onClick={() => {
                onDismissVisitor();
                onSendCommand({ command: 'UNLOCK' });
              }}
              className="btn-brutal font-display flex h-14 items-center justify-center gap-2 bg-[var(--accent)] px-4 text-sm font-bold text-[var(--accent-ink)] hover:bg-[var(--accent-strong)] disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none sm:text-base"
            >
              <Check className="h-4 w-4 sm:h-5 sm:w-5" />
              Approve
            </button>

            <button
              type="button"
              disabled={!visitorPromptActive}
              onClick={() => {
                onDismissVisitor();
                onSendCommand({ command: 'LOCK' });
              }}
              className="btn-brutal font-display flex h-14 items-center justify-center gap-2 bg-[var(--paper)] px-4 text-sm font-bold text-[var(--ink)] hover:bg-[var(--shade)] disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none sm:text-base"
            >
              <X className="h-4 w-4 sm:h-5 sm:w-5" />
              Deny
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
