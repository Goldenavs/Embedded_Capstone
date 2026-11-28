import { motion } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';

export function SplashScreen() {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-primary)]"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="flex flex-col items-center gap-3"
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <ShieldCheck className="h-7 w-7 text-[var(--accent-primary)]" />
        </div>
        <h1 className="text-xl font-bold tracking-tight">Smart Access</h1>
        <p className="text-xs text-[var(--text-secondary)]">
          BEC039 Door Security System
        </p>
      </motion.div>
    </motion.div>
  );
}
