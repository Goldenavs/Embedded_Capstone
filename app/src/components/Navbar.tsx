import { motion } from 'framer-motion';
import {
  BellRing,
  ClipboardList,
  Lock,
  Moon,
  ShieldAlert,
  Sun,
} from 'lucide-react';
import { cn } from '../lib/utils';
import type { MqttConnectionStatus, NavTabId } from '../types/door';

interface NavbarProps {
  activeTab: NavTabId;
  onTabChange: (tab: NavTabId) => void;
  connectionStatus: MqttConnectionStatus;
  isDark: boolean;
  alarmActive: boolean;
  onToggleTheme: () => void;
}

const NAV_ITEMS: { id: NavTabId; label: string; icon: typeof Lock }[] = [
  { id: 'deadbolt', label: 'Deadbolt', icon: Lock },
  { id: 'security', label: 'Security', icon: ShieldAlert },
  { id: 'visitor', label: 'Visitor', icon: BellRing },
  { id: 'audit', label: 'Audit', icon: ClipboardList },
];

export function Navbar({
  activeTab,
  onTabChange,
  connectionStatus,
  isDark,
  alarmActive,
  onToggleTheme,
}: NavbarProps) {
  const logoSrc = isDark ? '/Logo/Kandado-Dark.png' : '/Logo/Kandado-Light.png';

  return (
    <>
      {/* Top Navbar (Desktop & Compact Mobile Header) */}
      <header className="sticky top-0 z-30 border-b-2 border-[var(--ink)] bg-[var(--canvas)]">
        <div className="flex h-16 w-full items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <img
              src={logoSrc}
              alt="Kandado"
              className="rounded-brutal shadow-brutal-sm h-9 w-9 border-2 border-[var(--ink)] bg-[var(--paper)] object-contain p-0.5"
            />
            <span className="font-display text-lg font-black tracking-[-0.03em]">
              Kandado
            </span>
          </div>

          {/* Desktop Tab Navigation */}
          <nav aria-label="Primary" className="hidden items-center gap-3 md:flex lg:gap-5">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onTabChange(id)}
                  className={cn(
                    'font-mono-ui rounded-brutal relative flex cursor-pointer items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors',
                    isActive
                      ? 'text-[var(--accent-ink)]'
                      : 'text-[var(--ink-soft)] hover:text-[var(--ink)]',
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeNavPillDesktop"
                      className="rounded-brutal shadow-brutal-sm absolute inset-0 border-2 border-[var(--ink)] bg-[var(--accent)]"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">{label}</span>
                  {id === 'security' && alarmActive && (
                    <span
                      aria-label="Alarm active"
                      className="relative z-10 flex h-2.5 w-2.5"
                    >
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--danger)] opacity-75" />
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full border border-[var(--ink)] bg-[var(--danger)]" />
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Controls: MQTT Status & Theme Toggle */}
          <div className="flex items-center gap-2.5">
            <span
              className={cn(
                'font-mono-ui rounded-brutal shadow-brutal-sm flex h-8 items-center gap-1.5 border-2 border-[var(--ink)] px-2.5 text-[10px] font-bold uppercase tracking-wider text-[#241725]',
                connectionStatus === 'connected'
                  ? 'bg-[var(--sage)]'
                  : 'bg-[var(--accent-soft)]',
              )}
            >
              <span
                className={cn(
                  'h-2 w-2 rounded-full border border-[#241725]',
                  connectionStatus === 'connected'
                    ? 'animate-pulse bg-[#241725]'
                    : 'bg-[#FAF5E8]',
                )}
              />
              {connectionStatus}
            </span>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle theme"
              className="btn-brutal-sm flex h-8 w-8 items-center justify-center bg-[var(--paper)] text-[var(--ink)]"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Bottom Navbar (Mobile) */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-[var(--ink)] bg-[var(--canvas)] md:hidden"
      >
        <div className="grid grid-cols-4 gap-1.5 px-2 py-2">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onTabChange(id)}
                className={cn(
                  'font-mono-ui rounded-brutal relative flex cursor-pointer flex-col items-center justify-center gap-1 py-1.5 text-[10px] font-bold uppercase tracking-wider',
                  isActive
                    ? 'text-[var(--accent-ink)]'
                    : 'text-[var(--ink-soft)]',
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeNavPillMobile"
                    className="rounded-brutal shadow-brutal-sm absolute inset-0 border-2 border-[var(--ink)] bg-[var(--accent)]"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <Icon className="relative z-10 h-4 w-4" />
                <span className="relative z-10">{label}</span>
                {id === 'security' && alarmActive && (
                  <span
                    aria-label="Alarm active"
                    className="absolute top-1.5 right-3 z-10 flex h-2.5 w-2.5"
                  >
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--danger)] opacity-75" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full border border-[var(--ink)] bg-[var(--danger)]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
