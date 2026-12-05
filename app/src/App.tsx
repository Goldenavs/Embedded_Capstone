import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AuditLogTable } from './components/AuditLogTable';
import { LockControlCard } from './components/LockControlCard';
import { Navbar } from './components/Navbar';
import { SecurityAlarmCard } from './components/SecurityAlarmCard';
import { SplashScreen } from './components/SplashScreen';
import { VisitorAccessCard } from './components/VisitorAccessCard';
import { useAwsIotMqtt } from './hooks/useAwsIotMqtt';
import type { NavTabId } from './types/door';

export function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<NavTabId>('deadbolt');
  const [isDark, setIsDark] = useState(false);

  const {
    connectionStatus,
    telemetry,
    pendingCommand,
    unlockedAt,
    doorOpenedAt,
    ajarDismissedForOpen,
    visitorPromptActive,
    dismissVisitorPrompt,
    sendCommand,
  } = useAwsIotMqtt();

  useEffect(() => {
    const timer = window.setTimeout(() => setShowSplash(false), 1200);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (favicon) {
      favicon.href = isDark ? '/Logo/Kandado-Dark.png' : '/Logo/Kandado-Light.png';
    }
  }, [isDark]);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--canvas)] pb-20 text-[var(--ink)] md:pb-0">
      <AnimatePresence>{showSplash && <SplashScreen isDark={isDark} />}</AnimatePresence>

      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        connectionStatus={connectionStatus}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
      />

      <main className="flex w-full flex-1 flex-col space-y-5 px-4 py-6 sm:px-6 lg:px-8">
        {/* Global Forced-Entry Alert Banner */}
        <AnimatePresence>
          {telemetry.alarmActive && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="rounded-brutal shadow-brutal flex flex-wrap items-center justify-between gap-3 border-2 border-[var(--ink)] bg-[var(--danger)] px-4 py-3 text-[#FAF5E8]"
            >
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="h-5 w-5 animate-pulse" />
                <span className="font-mono-ui text-xs font-bold uppercase tracking-wider">
                  {telemetry.triggerSource === 'DOOR_AJAR'
                    ? 'DOOR LEFT OPEN'
                    : 'FORCED ENTRY DETECTED'}{' '}
                  · ALARM ACTIVE
                </span>
              </div>
              <button
                type="button"
                onClick={() => sendCommand({ command: 'SILENCE_ALARM' })}
                className="btn-brutal-sm font-mono-ui bg-[var(--paper)] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--ink)]"
              >
                Silence Alarm
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active Feature Screen */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 0.84, 0.44, 1] }}
            className="flex flex-1 flex-col"
          >
            {activeTab === 'deadbolt' && (
              <LockControlCard
                telemetry={telemetry}
                pendingCommand={pendingCommand}
                unlockedAt={unlockedAt}
                isDark={isDark}
                onSendCommand={sendCommand}
              />
            )}
            {activeTab === 'security' && (
              <SecurityAlarmCard
                telemetry={telemetry}
                doorOpenedAt={doorOpenedAt}
                ajarDismissedForOpen={ajarDismissedForOpen}
                onSendCommand={sendCommand}
              />
            )}
            {activeTab === 'visitor' && (
              <VisitorAccessCard
                telemetry={telemetry}
                visitorPromptActive={visitorPromptActive}
                onDismissVisitor={dismissVisitorPrompt}
                onSendCommand={sendCommand}
              />
            )}
            {activeTab === 'audit' && <AuditLogTable />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
