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
  onToggleTheme,
}: NavbarProps) {
  return (
    <>
      {/* Top Navbar (Desktop & Compact Mobile Header) */}
      <header className="sticky top-0 z-30 border-b-2 border-[var(--ink)] bg-[var(--canvas)]">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <div className="flex items-center gap-2.5">
            <div className="rounded-brutal shadow-brutal-sm flex h-8 w-8 items-center justify-center border-2 border-[var(--ink)] bg-[var(--accent)] text-[var(--accent-ink)]">
              <Lock className="h-4 w-4" />
            </div>
            <span className="font-display text-lg font-black tracking-[-0.03em]">
              SMART ACCESS
            </span>
            <span className="font-mono-ui rounded-brutal hidden border-2 border-[var(--ink)] bg-[var(--accent-wash)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--ink)] sm:inline-block">
              BEC039-NAVE
            </span>
          </div>

          {/* Desktop Tab Navigation */}
          <nav aria-label="Primary" className="hidden items-center gap-1.5 md:flex">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onTabChange(id)}
                  className={cn(
                    'font-mono-ui rounded-brutal relative flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors',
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
                </button>
              );
            })}
          </nav>

          {/* Right Controls: MQTT Status & Theme Toggle */}
          <div className="flex items-center gap-2.5">
            <span
              className={cn(
                'font-mono-ui rounded-brutal shadow-brutal-sm flex items-center gap-1.5 border-2 border-[var(--ink)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#241725]',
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
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
