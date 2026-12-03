import React, { useRef, useState, useEffect } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import type { FruitData } from "../data/fruits";
import { SplitText } from "./ui/SplitText";
import mangoFallback from "../assets/fruitImages/mango.png";

interface HeroFruitProps {
  fruit: FruitData;
}

const SPRING_PHYSICS = { stiffness: 280, damping: 26 };

export const HeroFruit: React.FC<HeroFruitProps> = ({ fruit }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 768);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Centerpiece Left-Roll Dynamics (moves from center to the left, counter-clockwise roll)
  const centerpieceX = useTransform(
    scrollYProgress,
    [0.04, 0.44],
    isDesktop ? ["0vw", "-22vw"] : ["0vw", "-10vw"],
  );
  const centerpieceY = useTransform(
    scrollYProgress,
    [0.04, 0.44],
    isDesktop ? [0, 20] : [0, -70],
  );
  const centerpieceScale = useTransform(
    scrollYProgress,
    [0.04, 0.44],
    [1, 1.25],
  );
  const centerpieceRotate = useTransform(
    scrollYProgress,
    [0.04, 0.44],
    [0, -26],
  );

  // Ambient Halo follows the mango to the left
  const haloScale = useTransform(
    scrollYProgress,
    [0, 0.45, 1],
    [0.9, 1.25, 1.5],
  );
  const haloOpacity = useTransform(
    scrollYProgress,
    [0, 0.45, 1],
    [0.35, 0.65, 0.85],
  );

  // Title Parallax (lifts and fades out cleanly as fruit rolls)
  const titleY = useTransform(scrollYProgress, [0, 0.2], [0, -45]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.18], [1, 0]);
  const titleScale = useTransform(scrollYProgress, [0, 0.2], [1, 0.95]);

  // Telemetry Cards Header & Staggered Entrance on Adjacent Right
  const telemetryHeaderOpacity = useTransform(
    scrollYProgress,
    [0.08, 0.24],
    [0, 1],
  );

  const card1X = useTransform(scrollYProgress, [0.08, 0.26], [45, 0]);
  const card1Opacity = useTransform(scrollYProgress, [0.08, 0.24], [0, 1]);

  const card2X = useTransform(scrollYProgress, [0.14, 0.32], [45, 0]);
  const card2Opacity = useTransform(scrollYProgress, [0.14, 0.3], [0, 1]);

  const card3X = useTransform(scrollYProgress, [0.2, 0.38], [45, 0]);
  const card3Opacity = useTransform(scrollYProgress, [0.2, 0.36], [0, 1]);

  const card4X = useTransform(scrollYProgress, [0.26, 0.44], [45, 0]);
  const card4Opacity = useTransform(scrollYProgress, [0.26, 0.42], [0, 1]);

  // Scroll prompt notice fades out immediately as scroll begins
  const scrollIndicatorOpacity = useTransform(
    scrollYProgress,
    [0, 0.06],
    [1, 0],
  );

  return (
    <div ref={containerRef} className="relative w-full h-[240vh]">
      {/* Sticky Viewport Stage */}
      <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between px-6 md:px-12 pt-20 pb-8">
        {/* Editorial Sub-Header & Telemetry Legend */}
        <div className="w-full flex justify-between items-center text-xs font-mono tracking-widest uppercase text-[var(--fruit-text-muted)] z-20">
          <div className="flex items-center gap-2">
            <span className="text-[var(--fruit-primary)]">[MONOGRAPH]</span>
            <span>{fruit.classification}</span>
          </div>
          <div className="hidden sm:flex items-center gap-3">
            <span>SCROLL PROGRESSION</span>
            <span className="inline-block w-12 h-1 bg-[var(--fruit-text)]/10 rounded-full overflow-hidden">
              <motion.span
                className="block h-full bg-[var(--fruit-primary)]"
                style={{
                  scaleX: scrollYProgress,
                  transformOrigin: "left",
                }}
              />
            </span>
          </div>
        </div>

        {/* Central Arena: Rolling Fruit + Editorial Title + Right Telemetry Grid */}
        <div className="relative w-full flex-1 flex items-center justify-center">
          {/* Hero Editorial Typography (Centered above fruit, fades on scroll) */}
          <motion.div
            style={{ y: titleY, opacity: titleOpacity, scale: titleScale }}
            className="absolute left-1/2 top-10 md:top-14 -translate-x-1/2 text-center z-20 select-none pointer-events-none w-full px-4"
          >
            <div className="overflow-hidden">
              <SplitText
                text={fruit.name.toUpperCase()}
                as="h1"
                className="font-serif italic font-normal text-6xl sm:text-8xl md:text-9xl lg:text-[10rem] leading-none tracking-tight text-(--fruit-text)"
                stagger={0.06}
                splitBy="chars"
                key={fruit.id}
              />
            </div>
            <div className="overflow-hidden mt-2">
              <SplitText
                text={fruit.tagline}
                as="p"
                className="font-mono text-xs sm:text-sm tracking-widest uppercase text-(--fruit-text-muted)"
                delay={0.3}
                stagger={0.03}
              />
            </div>
          </motion.div>

          {/* Centerpiece Mango Container (Translates left & scales on scroll) */}
          <motion.div
            style={{
              x: centerpieceX,
              y: centerpieceY,
              scale: centerpieceScale,
            }}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center z-20"
          >
            {/* Ambient Radial Glow travels with the mango */}
            <motion.div
              style={{
                scale: haloScale,
                opacity: haloOpacity,
              }}
              className="absolute pointer-events-none w-[340px] h-[340px] md:w-[480px] md:h-[480px] rounded-full bg-[radial-gradient(circle,var(--fruit-primary)_0%,color-mix(in_srgb,var(--fruit-secondary)_20%,transparent)_55%,transparent_80%)] blur-3xl -z-10"
            />

            {/* Specimen Frame & Badge (Stays upright while mango rolls) */}
            <div className="relative w-52 h-52 sm:w-64 sm:h-64 md:w-80 md:h-80 lg:w-96 lg:h-96 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border border-[var(--fruit-secondary)]/30 pointer-events-none scale-110" />
                <div className="absolute top-1 right-2 font-mono text-[10px] tracking-widest text-[var(--fruit-primary)] bg-[var(--fruit-surface-elevated)]/90 px-2.5 py-0.5 rounded-full border border-[var(--fruit-accent)]/50 backdrop-blur-xs shadow-xs z-30">
                  SPECIMEN #{fruit.id}
                </div>

              {/* Rolling Fruit Specimen Image */}
              <motion.img
                src={fruit.imageUrl}
                alt={fruit.name}
                onError={(e) => {
                  const target = e.currentTarget as HTMLImageElement;
                  if (target.src !== mangoFallback) {
                    target.src = mangoFallback;
                  }
                }}
                style={{
                  rotate: centerpieceRotate,
                  filter:
                    "drop-shadow(0 35px 55px rgba(0, 0, 0, 0.7)) drop-shadow(0 0 45px color-mix(in srgb, var(--fruit-primary) 30%, transparent))",
                }}
                className="w-full h-full object-contain select-none will-change-transform cursor-grab active:cursor-grabbing"
                draggable={false}
              />
            </div>
          </motion.div>

          {/* Adjacent Right Telemetry Grid (Appears on right side as fruit rolls left) */}
          <div className="absolute md:top-1/2 md:-translate-y-1/2 md:right-8 lg:right-16 bottom-6 md:bottom-auto left-4 right-4 md:left-auto w-auto md:w-full md:max-w-md lg:max-w-xl z-30 pointer-events-auto">
            {/* Telemetry Matrix Header */}
            <motion.div
              style={{ opacity: telemetryHeaderOpacity }}
              className="flex items-center justify-between mb-3 pb-2 border-b border-[var(--fruit-text)]/10"
            >
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-[var(--fruit-primary)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--fruit-primary)] animate-ping" />
                <span>TELEMETRY MATRIX</span>
              </div>
              <span className="font-mono text-[10px] tracking-wider text-[var(--fruit-text-muted)]">
                RATNAGIRI // SPECIMEN 01
              </span>
            </motion.div>

            {/* 2x2 Telemetry Cards Grid */}
            <div className="grid grid-cols-2 gap-3 md:gap-4">
              {/* Spec Card 1: Brix */}
              <motion.div
                style={{ x: card1X, opacity: card1Opacity }}
                whileHover={{ scale: 1.02, y: -2 }}
                transition={{ type: "spring", ...SPRING_PHYSICS }}
                className="p-3.5 sm:p-4 rounded-xl bg-[var(--fruit-surface-elevated)]/85 backdrop-blur-md border border-[var(--fruit-text)]/10 shadow-xs hover:border-[var(--fruit-primary)]/50 transition-colors"
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--fruit-text-muted)]">
                    BRIX DENSITY
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--fruit-primary)]" />
                </div>
                <div className="font-mono text-xl sm:text-2xl font-bold text-[var(--fruit-text)]">
                  {fruit.telemetry.brix}
                </div>
                <div className="font-sans text-[11px] text-[var(--fruit-text-muted)] mt-0.5">
                  Natural soluble solids & sweetness
                </div>
              </motion.div>

              {/* Spec Card 2: Terroir Origin */}
              <motion.div
                style={{ x: card2X, opacity: card2Opacity }}
                whileHover={{ scale: 1.02, y: -2 }}
                transition={{ type: "spring", ...SPRING_PHYSICS }}
                className="p-3.5 sm:p-4 rounded-xl bg-[var(--fruit-surface-elevated)]/85 backdrop-blur-md border border-[var(--fruit-text)]/10 shadow-xs hover:border-[var(--fruit-primary)]/50 transition-colors"
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--fruit-text-muted)]">
                    ORIGIN / TERROIR
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--fruit-secondary)]" />
                </div>
                <div className="font-mono text-base sm:text-lg font-bold text-[var(--fruit-text)] truncate">
                  {fruit.telemetry.origin}
                </div>
                <div className="font-sans text-[11px] text-[var(--fruit-text-muted)] mt-0.5">
                  Laterite soil & sea-breeze microclimate
                </div>
              </motion.div>

              {/* Spec Card 3: Vitamin C */}
              <motion.div
                style={{ x: card3X, opacity: card3Opacity }}
                whileHover={{ scale: 1.02, y: -2 }}
                transition={{ type: "spring", ...SPRING_PHYSICS }}
                className="p-3.5 sm:p-4 rounded-xl bg-[var(--fruit-surface-elevated)]/85 backdrop-blur-md border border-[var(--fruit-text)]/10 shadow-xs hover:border-[var(--fruit-primary)]/50 transition-colors"
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--fruit-text-muted)]">
                    VITAMIN C
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--fruit-primary)]" />
                </div>
                <div className="font-mono text-xl sm:text-2xl font-bold text-[var(--fruit-text)]">
                  {fruit.telemetry.vitaminC}
                </div>
                <div className="font-sans text-[11px] text-[var(--fruit-text-muted)] mt-0.5">
                  Bioactive ascorbic acid density
                </div>
              </motion.div>

              {/* Spec Card 4: Acidity & Harvest */}
              <motion.div
                style={{ x: card4X, opacity: card4Opacity }}
                whileHover={{ scale: 1.02, y: -2 }}
                transition={{ type: "spring", ...SPRING_PHYSICS }}
                className="p-3.5 sm:p-4 rounded-xl bg-[var(--fruit-surface-elevated)]/85 backdrop-blur-md border border-[var(--fruit-text)]/10 shadow-xs hover:border-[var(--fruit-primary)]/50 transition-colors"
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--fruit-text-muted)]">
                    HARVEST WINDOW
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--fruit-secondary)]" />
                </div>
                <div className="font-mono text-base sm:text-lg font-bold text-[var(--fruit-text)]">
                  {fruit.telemetry.harvest}
                </div>
                <div className="font-sans text-[11px] text-[var(--fruit-text-muted)] mt-0.5">
                  Acidity: {fruit.telemetry.acidity}
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Scroll Prompt Notice */}
        <motion.div
          style={{ opacity: scrollIndicatorOpacity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 text-center pointer-events-none z-20"
        >
          <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--fruit-text-muted)]">
            Scroll to Inspect Specimen
          </span>
          <span className="w-4 h-6 rounded-full border border-[var(--fruit-text-muted)]/50 flex items-start justify-center p-1">
            <span className="w-1 h-1.5 rounded-full bg-[var(--fruit-primary)] animate-bounce" />
          </span>
        </motion.div>
      </div>
    </div>
  );
};
