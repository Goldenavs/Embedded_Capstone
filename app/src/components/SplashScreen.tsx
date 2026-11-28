import { motion } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';

export function SplashScreen() {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--canvas)] px-4 text-[var(--ink)]"
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 0.84, 0.44, 1] }}
        className="rounded-brutal shadow-brutal flex flex-col items-center border-2 border-[var(--ink)] bg-[var(--paper)] px-10 py-8 text-center"
      >
        <div className="rounded-brutal shadow-brutal-sm mb-4 flex h-14 w-14 items-center justify-center border-2 border-[var(--ink)] bg-[var(--accent)] text-[var(--accent-ink)]">
          <ShieldCheck className="h-7 w-7" />
        </div>
        <h1 className="font-display text-3xl font-black tracking-[-0.03em]">
          CPE461 Capstone
        </h1>
        <p className="font-mono-ui mt-2 rounded border-2 border-[var(--ink)] bg-[var(--accent-wash)] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink)]">
          BEC039 · INITIALIZING
        </p>
      </motion.div>
    </motion.div>
  );
}
