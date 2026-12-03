import React, { useEffect } from "react";
import Lenis from "lenis";
import { motion } from "motion/react";
import type { FruitData } from "../data/fruits";

interface RootLayoutProps {
  fruit: FruitData;
  children: React.ReactNode;
}

const SPRING_PHYSICS = { stiffness: 280, damping: 26 };

export const RootLayout: React.FC<RootLayoutProps> = ({ fruit, children }) => {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 2.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    let rafId: number;

    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };

    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  const dynamicStyles = {
    "--fruit-primary": fruit.palette.primary,
    "--fruit-secondary": fruit.palette.secondary,
    "--fruit-accent": fruit.palette.accent,
    "--fruit-surface": fruit.palette.surface,
    "--fruit-text": fruit.palette.text,
    "--fruit-text-muted": fruit.palette.textMuted,
    "--fruit-glow": fruit.palette.accentGlow,
  } as React.CSSProperties;

  return (
    <div
      style={dynamicStyles}
      className="min-h-screen w-full bg-[var(--fruit-surface)] text-[var(--fruit-text)] transition-colors duration-700 ease-out selection:bg-[var(--fruit-primary)] selection:text-white"
    >
      {/* Editorial Navigation Header */}
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 md:px-12 backdrop-blur-md bg-[var(--fruit-surface)]/70 border-b border-[var(--fruit-text)]/10 transition-colors duration-500">
        <div className="flex items-center gap-3">
          <span className="h-2 w-2 rounded-full bg-[var(--fruit-primary)] animate-pulse" />
          <span className="font-mono text-xs uppercase tracking-widest text-[var(--fruit-text)]">
            FRUIT ARCHIVE // v0.5
          </span>
        </div>

        <div className="hidden md:flex items-center gap-8 font-sans text-xs tracking-wider uppercase text-[var(--fruit-text-muted)]">
          <span className="italic font-serif text-sm tracking-normal capitalize text-[var(--fruit-text)]">
            {fruit.botanicalName}
          </span>
          <span className="h-3 w-px bg-[var(--fruit-text)]/15" />
          <span className="font-mono">{fruit.telemetry.origin}</span>
        </div>

        <motion.div
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          transition={{ type: "spring", ...SPRING_PHYSICS }}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[var(--fruit-secondary)]/40 bg-[var(--fruit-surface-elevated)]/75 text-xs font-mono text-[var(--fruit-text)] shadow-xs cursor-pointer fruit-hover-shadow hover:border-[var(--fruit-accent)]"
        >
          <span className="text-(--fruit-primary) font-bold">BRIX</span>
          <span className="text-(--fruit-secondary) font-semibold">
            {fruit.telemetry.brix}
          </span>
        </motion.div>

      </header>

      {/* Main Content */}
      <main className="w-full">{children}</main>

      {/* Subtle Colophon Footer */}
      <footer className="w-full border-t border-[var(--fruit-text)]/10 py-12 px-6 md:px-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 font-mono text-xs text-[var(--fruit-text-muted)]">
        <div>
          <p className="font-serif italic text-base text-[var(--fruit-text)] mb-1">
            The Editorial Fruit Compendium
          </p>
        </div>
        <div className="flex items-center gap-6">
          <span>LAT 16.9902° N</span>
          <span>LONG 73.3120° E</span>
          <span className="text-[var(--fruit-primary)] font-bold">
            AUTHENTIC SPECIMEN
          </span>
        </div>
      </footer>
    </div>
  );
};
