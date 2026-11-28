import { AnimatePresence, motion } from 'framer-motion';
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

  const { connectionStatus, telemetry, sendCommand } = useAwsIotMqtt();

  useEffect(() => {
    const timer = window.setTimeout(() => setShowSplash(false), 1200);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] pb-20 md:pb-8">
      <AnimatePresence>{showSplash && <SplashScreen />}</AnimatePresence>

      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        connectionStatus={connectionStatus}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
      />

      <main className="mx-auto max-w-5xl px-4 py-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
          >
            {activeTab === 'deadbolt' && (
              <LockControlCard telemetry={telemetry} onSendCommand={sendCommand} />
            )}
            {activeTab === 'security' && (
              <SecurityAlarmCard telemetry={telemetry} onSendCommand={sendCommand} />
            )}
            {activeTab === 'visitor' && (
              <VisitorAccessCard telemetry={telemetry} onSendCommand={sendCommand} />
            )}
            {activeTab === 'audit' && <AuditLogTable />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
