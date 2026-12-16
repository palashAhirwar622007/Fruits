import React, { useEffect, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import type { FruitData } from "../../data/fruits";
import mangoFallback from "../../assets/fruitImages/mango.png";
import { SplitText } from "../ui/SplitText";
import { GameOfLife } from "./GameOfLife";
import { VitaminCIndicator } from "./VitaminCIndicator";
import { BackgroundAdjuster } from "./BackgroundAdjuster";

interface HeroProps {
  fruit: FruitData;
  onOpenArchive?: () => void;
}

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

/** Parses a harvest string (e.g. "Peak Feb — Jun") into highlighted month indices (0-11). */
const getPeakMonthIndices = (harvest: string): Set<number> => {
  const lower = harvest.toLowerCase();
  if (lower.includes("year") || lower.includes("all")) {
    return new Set(MONTH_LABELS.map((_, idx) => idx));
  }

  const matches = lower.match(
    /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*/g,
  );
  if (!matches || matches.length === 0) return new Set();

  const indices = matches
    .map((m) =>
      MONTH_LABELS.findIndex((label) => label.toLowerCase() === m.slice(0, 3)),
    )
    .filter((idx) => idx !== -1);

  if (indices.length === 0) return new Set();
  if (indices.length === 1) return new Set(indices);

  const start = indices[0];
  const end = indices[indices.length - 1];
  const result = new Set<number>();

  let current = start;
  for (let step = 0; step < 12; step++) {
    result.add(current);
    if (current === end) break;
    current = (current + 1) % 12;
  }

  return result;
};

/** Interpolates background tone from lightest (#FFFDF9 at 0) through #FAF6F0 (0.15) to darkest (#140F0A at 1). */
const getBackgroundToneColor = (tone: number): string => {
  const t = Math.min(1, Math.max(0, tone));
  const lerp = (a: number, b: number, p: number) => Math.round(a + (b - a) * p);

  if (t <= 0.15) {
    const p = t / 0.15;
    return `rgb(${lerp(255, 250, p)}, ${lerp(253, 246, p)}, ${lerp(249, 240, p)})`;
  }

  const p = (t - 0.15) / 0.85;
  return `rgb(${lerp(250, 20, p)}, ${lerp(246, 15, p)}, ${lerp(240, 10, p)})`;
};

export const Hero: React.FC<HeroProps> = ({ fruit, onOpenArchive }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [maxX, setMaxX] = useState(0);
  const [showTitleAndTagline, setShowTitleAndTagline] = useState(true);
  const [bgTone, setBgTone] = useState(0.15);

  useEffect(() => {
    const updateMaxX = () => {
      const isDesktop = window.innerWidth >= 768;
      const boxWidth = isDesktop ? 320 : 224;
      const leftOffset = isDesktop ? 56 : 32;
      const rightPadding = isDesktop ? 40 : 24;
      setMaxX(
        Math.max(0, window.innerWidth - boxWidth - leftOffset - rightPadding),
      );
    };

    updateMaxX();
    window.addEventListener("resize", updateMaxX);
    return () => window.removeEventListener("resize", updateMaxX);
  }, []);

  // Track scroll across 250vh runway
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Low-friction spring inertia so motion glides and settles after scroll stops
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 22,
    mass: 0.8,
  });

  // 1. Gravity drop: starts in top-left box (0px), accelerates downward to lower stage
  const fruitY = useTransform(
    smoothProgress,
    [0, 0.55, 1],
    ["0vh", "36vh", "44vh"],
  );
  // 2. Rightward drift + clockwise rotation all the way to the right as it drops
  const fruitX = useTransform(
    smoothProgress,
    [0, 0.55, 1],
    [0, maxX * 0.3, maxX],
  );
  const fruitRotate = useTransform(
    smoothProgress,
    [0, 0.35, 0.75, 1],
    [0, 120, 290, 360],
  );
  const fruitScale = useTransform(smoothProgress, [0, 0.5, 1], [1, 1.06, 0.92]);

  // Detect 50% scroll to swipe away Title & Tagline and reveal Bento Grid
  useMotionValueEvent(smoothProgress, "change", (latest) => {
    setShowTitleAndTagline(latest < 0.5);
  });

  // 3. Top-stage (0% scroll) asymmetric bottom accent blocks slide off-screen by ~45-50% scroll
  const leftBlockX = useTransform(smoothProgress, [0, 0.45], ["0vw", "-85vw"]);
  const rightBlockX = useTransform(smoothProgress, [0, 0.45], ["0vw", "65vw"]);
  const accentBlocksOpacity = useTransform(
    smoothProgress,
    [0.25, 0.48],
    [1, 0],
  );
  const scrollPromptOpacity = useTransform(smoothProgress, [0, 0.12], [1, 0]);

  const peakMonthIndices = getPeakMonthIndices(fruit.telemetry.harvest);
  const accentColor = /^[0-9a-fA-F]{6}$/.test(fruit.palette.accent)
    ? `#${fruit.palette.accent}`
    : fruit.palette.accent || "#1C1917";

  return (
    <section
      ref={containerRef}
      style={{ backgroundColor: getBackgroundToneColor(bgTone) }}
      className="relative w-full h-[250vh] text-[#1C1917]"
    >
      {/* Sticky 100vh Viewport Stage */}
      <div className="sticky top-0 h-screen w-full overflow-hidden p-6 md:p-10">
        {/* LAYER 1: Asymmetric Grid Slots from your sketch */}
        <div className="relative z-10 grid h-full w-full grid-cols-12 grid-rows-6 gap-4">
          {/* TOP-LEFT BOX (Cols 1-4, Rows 1-4): Initial Fruit Frame -> Freed Details Spot */}
          <div className="col-span-12 md:col-span-4 row-span-3 md:row-span-4 p-4 flex flex-col justify-between relative">
            <motion.div
              aria-hidden={!showTitleAndTagline}
              initial={false}
              animate={{
                opacity: showTitleAndTagline ? 1 : 0,
                scale: showTitleAndTagline ? 1 : 0.96,
              }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute inset-0 border border-black/15 p-4 flex justify-between items-start font-mono text-[11px] uppercase tracking-widest text-neutral-500"
            >
              <span>SPECIMEN // #{fruit.id}</span>
              <span>{fruit.telemetry.brix}</span>
            </motion.div>
          </div>

          {/* TOP-MIDDLE STRIP (Cols 5-10, Rows 1-3): Oversized Title */}
          <div className="relative col-span-9 md:col-span-6 row-span-2 md:row-span-3 pt-14 md:pt-16 flex flex-col justify-end pb-4">
            <SplitText
              text={fruit.botanicalName}
              as="span"
              splitBy="chars"
              stagger={0.015}
              duration={0.4}
              isVisible={showTitleAndTagline}
              className="font-mono text-xs italic text-neutral-500 mb-1"
            />
            <div style={{ color: fruit.palette.primary }}>
              <SplitText
                text={fruit.name}
                as="h1"
                splitBy="chars"
                stagger={0.03}
                duration={0.5}
                isVisible={showTitleAndTagline}
                className="font-serif uppercase tracking-tight leading-[0.9] text-[clamp(2.5rem,5.8vw,6.2rem)]"
              />
            </div>
            <motion.span
              aria-hidden="true"
              initial={false}
              animate={{
                scaleX: showTitleAndTagline ? 1 : 0,
                opacity: showTitleAndTagline ? 1 : 0,
              }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: "left" }}
              className="pointer-events-none absolute bottom-0 left-0 right-0 h-px bg-black/15"
            />
          </div>

          {/* TOP-RIGHT CORNER (Cols 11-12, Rows 1-2): Fruititionary Button */}
          <div className="relative z-30 col-span-3 md:col-span-2 row-span-2 flex items-start justify-end">
            <button
              onClick={onOpenArchive}
              className="rounded-full bg-[#1C1917] text-[#FAF6F0] px-4 py-2.5 font-mono text-xs uppercase tracking-wider hover:scale-105 transition-transform cursor-pointer"
            >
              Fruititionary →
            </button>
          </div>

          {/* MIDDLE STRIP UNDER TITLE (Cols 5-12, Row 3): Tagline */}
          <div className="relative col-span-12 md:col-span-8 row-span-1 flex items-center py-2">
            <SplitText
              text={fruit.tagline}
              as="p"
              splitBy="chars"
              stagger={0.012}
              duration={0.4}
              isVisible={showTitleAndTagline}
              className="font-mono text-xs md:text-sm uppercase tracking-wider text-neutral-700"
            />
            <motion.span
              aria-hidden="true"
              initial={false}
              animate={{
                scaleX: showTitleAndTagline ? 1 : 0,
                opacity: showTitleAndTagline ? 1 : 0,
              }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: "left" }}
              className="pointer-events-none absolute bottom-0 left-0 right-0 h-px bg-black/10"
            />
          </div>

          {/* TOP-STAGE ASYMMETRIC ACCENT BLOCKS (0% -> 45-50% scroll slide-out) */}
          <motion.div
            aria-hidden="true"
            style={{
              x: leftBlockX,
              opacity: accentBlocksOpacity,
              backgroundColor: fruit.palette.primary,
            }}
            className="pointer-events-none col-span-7 md:col-start-1 md:col-span-7 row-start-5 row-span-2 self-center h-24 md:h-32 rounded-2xl will-change-transform"
          />
          <motion.div
            style={{ opacity: scrollPromptOpacity }}
            className="pointer-events-none col-span-1 col-start-8 md:col-start-8 md:col-span-1 row-start-5 row-span-2 self-center flex flex-col items-center justify-center text-center"
          >
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="flex flex-col items-center gap-1.5"
            >
              <span className="font-mono text-[10px] uppercase tracking-widest text-neutral-500 whitespace-nowrap">
                Scroll Down
              </span>
              <ArrowDown
                className="w-4 h-4"
                style={{ color: fruit.palette.primary }}
              />
            </motion.div>
          </motion.div>
          <motion.div
            aria-hidden="true"
            style={{
              x: rightBlockX,
              opacity: accentBlocksOpacity,
              backgroundColor: fruit.palette.primary,
            }}
            className="pointer-events-none col-span-4 col-start-9 md:col-start-9 md:col-span-4 row-start-5 row-span-2 self-center h-24 md:h-32 rounded-2xl will-change-transform"
          />

          {/* Post-50% Scroll Asymmetric Bento Grid */}
          <motion.div
            aria-hidden={showTitleAndTagline}
            initial={false}
            animate={{
              opacity: showTitleAndTagline ? 0 : 1,
              y: showTitleAndTagline ? 20 : 0,
            }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none col-span-12 row-span-6 grid grid-cols-2 md:grid-cols-12 md:grid-rows-12 gap-3 md:gap-4"
            style={
              {
                position: "absolute",
                inset: 0,
                "--bento-shadow-color": fruit.palette.secondary,
              } as React.CSSProperties
            }
          >
            {/* ORIGIN: Top-Left Large Box */}
            <div
              className={`${
                showTitleAndTagline
                  ? "pointer-events-none"
                  : "pointer-events-auto"
              } col-span-2 md:col-start-1 md:col-span-4 md:row-start-1 md:row-span-6 rounded-2xl border border-black/15 bg-[#FAF6F0]/85 p-5 flex flex-col justify-between bento-hover-shadow`}
            >
              <span className="font-mono text-[11px] uppercase tracking-widest text-neutral-400">
                ORIGIN
              </span>
              <div className="space-y-2 mt-auto">
                <p className="font-serif text-2xl md:text-3xl leading-snug">
                  {fruit.telemetry.origin}
                </p>
                <p className="text-xs md:text-sm text-neutral-600 leading-relaxed line-clamp-4">
                  {fruit.description}
                </p>
              </div>
            </div>

            {/* Empty spacer for top-middle progress bar */}
            <div className="hidden md:block md:col-start-5 md:col-span-5 md:row-start-1 md:row-span-1" />

            {/* Background Tone Adjuster: Middle-Left Vertical (Between Origin and Brix) */}
            <div className="col-span-1 md:col-start-5 md:col-span-1 md:row-start-2 md:row-span-4 rounded-xl bento-hover-shadow">
              <BackgroundAdjuster
                value={bgTone}
                onChange={setBgTone}
                primaryColor={fruit.palette.primary}
                secondaryColor={fruit.palette.secondary}
                isInteractive={!showTitleAndTagline}
              />
            </div>

            {/* BRIX: Upper-Middle Box */}
            <div
              className={`${
                showTitleAndTagline
                  ? "pointer-events-none"
                  : "pointer-events-auto"
              } col-span-1 md:col-start-6 md:col-span-4 md:row-start-2 md:row-span-4 rounded-2xl border border-black/15 bg-[#FAF6F0]/85 p-5 flex flex-col justify-between bento-hover-shadow`}
            >
              <span className="font-mono text-[11px] uppercase tracking-widest text-neutral-400">
                BRIX
              </span>
              <p className="font-serif text-3xl md:text-5xl tracking-tight">
                {fruit.telemetry.brix}
              </p>
            </div>

            {/* Conway's Game of Life: Right-Side Medium (Below Fruititionary) */}
            <div className="hidden md:block md:col-start-10 md:col-span-3 md:row-start-3 md:row-span-4 rounded-2xl bento-hover-shadow">
              <GameOfLife
                primaryColor={fruit.palette.primary}
                isInteractive={!showTitleAndTagline}
              />
            </div>

            {/* Primary Accent Bar: Left Horizontal (Below Origin) */}
            <div
              className={`${
                showTitleAndTagline
                  ? "pointer-events-none"
                  : "pointer-events-auto"
              } hidden md:block md:col-start-1 md:col-span-4 md:row-start-7 md:row-span-2 rounded-2xl bento-hover-shadow`}
              style={{ backgroundColor: fruit.palette.primary }}
            />

            {/* VITAMIN C: Lower-Middle Box */}
            <div
              className={`${
                showTitleAndTagline
                  ? "pointer-events-none"
                  : "pointer-events-auto"
              } col-span-1 md:col-start-5 md:col-span-3 md:row-start-6 md:row-span-3 rounded-2xl border border-black/15 bg-[#FAF6F0]/85 p-4 flex items-center justify-between gap-2 bento-hover-shadow`}
            >
              <div className="h-full flex flex-col justify-between min-w-0">
                <span className="font-mono text-[11px] uppercase tracking-widest text-neutral-400">
                  VITAMIN C
                </span>
                <p className="font-mono text-base md:text-lg font-medium">
                  {fruit.telemetry.vitaminC}
                </p>
              </div>
              <VitaminCIndicator
                vitaminC={fruit.telemetry.vitaminC}
                primaryColor={fruit.palette.primary}
                isVisible={!showTitleAndTagline}
              />
            </div>

            {/* Primary Accent Box: Lower-Middle Square */}
            <div
              className={`${
                showTitleAndTagline
                  ? "pointer-events-none"
                  : "pointer-events-auto"
              } hidden md:block md:col-start-8 md:col-span-2 md:row-start-6 md:row-span-3 rounded-2xl bento-hover-shadow`}
              style={{ backgroundColor: fruit.palette.primary }}
            />

            {/* PEAK MONTHS: Bottom Wide Box */}
            <div
              className={`${
                showTitleAndTagline
                  ? "pointer-events-none"
                  : "pointer-events-auto"
              } col-span-2 md:col-start-1 md:col-span-9 md:row-start-9 md:row-span-4 rounded-2xl border border-black/15 bg-[#FAF6F0]/85 p-5 flex flex-col sm:flex-row items-stretch justify-between gap-4 bento-hover-shadow`}
            >
              <div className="flex flex-col justify-between">
                <span className="font-mono text-[11px] uppercase tracking-widest text-neutral-400">
                  PEAK MONTHS
                </span>
                <p className="font-serif text-2xl md:text-4xl leading-snug">
                  {fruit.telemetry.harvest}
                </p>
              </div>

              {/* 4x3 Peak Months Calendar */}
              <div className="rounded-xl border border-black/20 p-2.5 grid grid-cols-4 gap-1.5 sm:w-[54%] md:w-[50%] shrink-0">
                {MONTH_LABELS.map((month, idx) => {
                  const isActive = peakMonthIndices.has(idx);
                  return (
                    <div
                      key={month}
                      style={
                        isActive
                          ? {
                              backgroundColor: accentColor,
                              borderColor: accentColor,
                              color: "#FAF6F0",
                            }
                          : undefined
                      }
                      className={`rounded-lg border px-2 py-1 flex items-center justify-center font-mono text-xs md:text-sm font-medium transition-colors ${
                        isActive
                          ? "shadow-xs"
                          : "border-black/20 text-neutral-700"
                      }`}
                    >
                      {month}
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Always-Visible Scroll Progress Bar (Top-Middle Slot above Title / BRIX) */}
        <div className="pointer-events-none absolute inset-0 z-20 p-6 md:p-10 grid grid-cols-2 md:grid-cols-12 md:grid-rows-12 gap-3 md:gap-4">
          <div className="hidden md:block md:col-start-5 md:col-span-5 md:row-start-1 md:row-span-1 rounded-xl border border-black/15 bg-[#FAF6F0]/60 overflow-hidden">
            <motion.div
              style={{
                scaleX: smoothProgress,
                transformOrigin: "left",
                backgroundColor: fruit.palette.primary,
              }}
              className="h-full w-full"
            />
          </div>
        </div>

        {/* LAYER 2: Free-Moving Fruit Specimen + Box (Starts inside Top-Left Box, drops & rotates clockwise to the right on scroll) */}
        <motion.div
          style={{
            x: fruitX,
            y: fruitY,
            rotate: fruitRotate,
            scale: fruitScale,
          }}
          className="pointer-events-none absolute left-8 top-16 md:left-14 md:top-20 z-20 w-56 md:w-80 aspect-square border border-black/15 bg-[#FAF6F0]/75 backdrop-blur-xs p-4 flex items-center justify-center will-change-transform"
        >
          <img
            src={fruit.imageUrl}
            alt={fruit.name}
            onError={(e) => {
              const target = e.currentTarget as HTMLImageElement;
              if (target.src !== mangoFallback) {
                target.src = mangoFallback;
              }
            }}
            className="w-full h-full object-contain drop-shadow-[0_28px_32px_rgba(0,0,0,0.22)]"
          />
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
