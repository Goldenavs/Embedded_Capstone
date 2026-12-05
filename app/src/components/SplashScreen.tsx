import { motion } from 'framer-motion';

interface SplashScreenProps {
  isDark: boolean;
}

export function SplashScreen({ isDark }: SplashScreenProps) {
  const logoSrc = isDark ? '/Logo/Kandado-Dark.png' : '/Logo/Kandado-Light.png';

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--canvas)] px-4 text-[var(--ink)]"
    >
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.16, 0.84, 0.44, 1] }}
        className="rounded-brutal shadow-brutal flex flex-col items-center border-2 border-[var(--ink)] bg-[var(--paper)] px-14 py-12 text-center sm:px-20 sm:py-16"
      >
        <img
          src={logoSrc}
          alt="Kandado"
          className="mb-6 h-28 w-28 object-contain sm:h-36 sm:w-36"
        />
        <h1 className="font-display text-4xl font-black tracking-[-0.03em] sm:text-5xl">
          Kandado
        </h1>
      </motion.div>
    </motion.div>
  );
}
