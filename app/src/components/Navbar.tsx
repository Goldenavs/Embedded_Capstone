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
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold tracking-tight">Smart Access</span>
            <span className="hidden rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)] sm:inline-block">
              BEC039-Capstone-Thing-Nave
            </span>
          </div>

          {/* Desktop Tab Navigation */}
          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onTabChange(id)}
                  className={cn(
                    'relative flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeNavPillDesktop"
                      className="absolute inset-0 rounded-lg bg-[var(--bg-subtle)]"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  <Icon className="relative z-10 h-4 w-4" />
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Controls: MQTT Status & Theme Toggle */}
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-medium capitalize text-[var(--text-secondary)]">
              {connectionStatus}
            </span>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle theme"
              className="rounded-lg border border-[var(--border-subtle)] p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Bottom Navbar (Mobile) */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] md:hidden"
      >
        <div className="grid grid-cols-4 gap-1 px-2 py-1.5">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onTabChange(id)}
                className={cn(
                  'relative flex flex-col items-center justify-center gap-0.5 rounded-lg py-1.5 text-xs font-medium',
                  isActive
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)]',
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeNavPillMobile"
                    className="absolute inset-0 rounded-lg bg-[var(--bg-subtle)]"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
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
