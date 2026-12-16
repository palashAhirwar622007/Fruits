import React, { useEffect, useState } from "react";
import Lenis from "lenis";
import { alphonsoMango, type FruitData } from "./data/fruits";
import { fetchDailyFruit } from "./services/fruitApi";
import { SplitText } from "./components/ui/SplitText";
import Fruititionary from "./components/Fruititionary";
import Hero from "./components/v2/Hero";

const App: React.FC = () => {
  const [fruit, setFruit] = useState<FruitData>(alphonsoMango);
  const [isFruititionary, setIsFruititionary] = useState<boolean>(false);

  const handleToggleFruititionary = () => {
    setIsFruititionary((prev) => !prev);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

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

  useEffect(() => {
    let isMounted = true;

    fetchDailyFruit()
      .then(({ fruit: liveFruit }) => {
        if (isMounted) {
          setFruit(liveFruit);
        }
      })
      .catch((err) => {
        console.warn("Using fallback local data due to fetch error:", err);
        if (isMounted) {
          setFruit(alphonsoMango);
        }
      });

    return () => {
      isMounted = false;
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
      className="min-h-screen w-full bg-[#FAF6F0] text-[#1C1917] selection:bg-[var(--fruit-primary)] selection:text-white"
    >
      {isFruititionary ? (
        <div className="pt-10 pb-16 px-4 md:px-10 max-w-7xl mx-auto min-h-screen">
          <div className="mb-6 px-6 flex items-start justify-between gap-4">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-[var(--fruit-primary)] block mb-1">
                ARCHIVE // SPECIMEN COMPENDIUM
              </span>
              <h1 className="font-serif italic text-4xl sm:text-5xl md:text-6xl text-[var(--fruit-text)]">
                <SplitText text="Fruititionary" splitBy="chars" duration={0.5} />
              </h1>
            </div>
            <button
              onClick={handleToggleFruititionary}
              className="rounded-full bg-[#1C1917] text-[#FAF6F0] px-4 py-2.5 font-mono text-xs uppercase tracking-wider hover:scale-105 transition-transform cursor-pointer shrink-0"
            >
              ← Showcase
            </button>
          </div>
          <Fruititionary
            setFruit={(selectedFruit) => {
              setFruit(selectedFruit);
              setIsFruititionary(false);
              window.scrollTo({ top: 0, behavior: "instant" });
            }}
          />
        </div>
      ) : (
        <Hero fruit={fruit} onOpenArchive={handleToggleFruititionary} />
      )}
    </div>
  );
};

export default App;
