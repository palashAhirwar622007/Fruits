import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { alphonsoMango, type FruitData } from "./data/fruits";
import { fetchDailyFruit } from "./services/fruitApi";
import { RootLayout } from "./components/RootLayout";
import { HeroFruit } from "./components/HeroFruit";
import { SplitText } from "./components/ui/SplitText";
import Fruititionary from "./components/Fruititionary";

const SPRING_PHYSICS = { stiffness: 280, damping: 26 };

const App: React.FC = () => {
  const [fruit, setFruit] = useState<FruitData>(alphonsoMango);
  const [isLive, setIsLive] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isFruititionary, setIsFruititionary] = useState<boolean>(false);

  const handleFruititionaryClick = () => {
    setIsFruititionary((prev) => !prev);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  useEffect(() => {
    let isMounted = true;

    fetchDailyFruit()
      .then(({ fruit: liveFruit, isLive: liveStatus }) => {
        if (isMounted) {
          setFruit(liveFruit);
          setIsLive(liveStatus);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        console.warn("Using fallback local data due to fetch error:", err);
        if (isMounted) {
          setFruit(alphonsoMango);
          setIsLive(false);
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <RootLayout fruit={fruit}>
      {/* Fruititionary Navigation Button (Themed & Fixed in Navigation Bar) */}
      <motion.button
        onClick={handleFruititionaryClick}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.96 }}
        transition={{ type: "spring", ...SPRING_PHYSICS }}
        className="fixed top-3.5 right-24 sm:right-32 md:right-40 z-50 inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 rounded-md border border-[var(--fruit-primary)]/70 bg-[var(--fruit-surface-elevated)]/95 backdrop-blur-md text-[11px] sm:text-xs font-mono font-medium tracking-wider uppercase text-[var(--fruit-text)] fruititionary-btn hover:border-[var(--fruit-primary)] hover:bg-[var(--fruit-primary)] hover:text-white cursor-pointer"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-(--fruit-secondary) animate-pulse" />
        {isFruititionary ? "SHOWCASE" : "FRUITITIONARY"}
      </motion.button>

      {isFruititionary ? (
        <div className="pt-24 pb-16 px-4 md:px-8 max-w-7xl mx-auto min-h-screen">
          <div className="mb-6 px-6">
            <span className="font-mono text-xs uppercase tracking-widest text-[var(--fruit-primary)] block mb-1">
              ARCHIVE // SPECIMEN COMPENDIUM
            </span>
            <h1 className="font-serif italic text-4xl sm:text-5xl md:text-6xl text-[var(--fruit-text)]">
              {/* Fruititionary */}
              <SplitText text="Fruitionary" splitBy="chars" duration={0.5} />
            </h1>
          </div>
          <Fruititionary
            setFruit={(selectedFruit) => {
              setFruit(selectedFruit);
              setIsFruititionary(false);
            }}
          />
        </div>
      ) : (
        <>
          {/* Scroll-Linked Hero Section */}
          <HeroFruit fruit={fruit} />

          {/* Editorial Monograph Section */}
          <section className="relative w-full max-w-6xl mx-auto px-6 md:px-12 py-24 md:py-36">
            <div className="flex flex-col md:flex-row gap-12 md:gap-20 items-start">
              {/* Left Column: Monograph Index */}
              <div className="md:w-1/3 md:sticky md:top-28">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-mono text-xs uppercase tracking-widest text-[var(--fruit-primary)]">
                    SECTION 02 // TERROIR MONOGRAPH
                  </span>
                  {isLive ? (
                    <span className="font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 font-bold">
                      ● ATLAS LIVE
                    </span>
                  ) : (
                    <span className="font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full border border-[var(--fruit-text)]/15 bg-[var(--fruit-surface-elevated)] text-[var(--fruit-text-muted)]">
                      {isLoading ? "SYNCING..." : "ARCHIVE"}
                    </span>
                  )}
                </div>

                <p className="font-mono text-xs uppercase tracking-widest text-[var(--fruit-text-muted)]">
                  {fruit.telemetry.origin}
                </p>

                <div className="mt-8 pt-8 border-t border-[var(--fruit-text)]/10 space-y-4 font-mono text-xs">
                  <div className="flex justify-between py-1 border-b border-[var(--fruit-text)]/5">
                    <span className="text-[var(--fruit-text-muted)]">
                      SOIL pH
                    </span>
                    <span className="font-bold text-[var(--fruit-text)]">
                      {fruit.telemetry.ph}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-[var(--fruit-text)]/5">
                    <span className="text-[var(--fruit-text-muted)]">
                      SUGAR DENSITY
                    </span>
                    <span className="font-bold text-[var(--fruit-primary)]">
                      {fruit.telemetry.brix}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-[var(--fruit-text)]/5">
                    <span className="text-[var(--fruit-text-muted)]">
                      ASCORBIC ACID
                    </span>
                    <span className="font-bold text-[var(--fruit-text)]">
                      {fruit.telemetry.vitaminC}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-[var(--fruit-text)]/5">
                    <span className="text-[var(--fruit-text-muted)]">
                      HARVEST WINDOW
                    </span>
                    <span className="font-bold text-[var(--fruit-secondary)]">
                      {fruit.telemetry.harvest}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Column: Editorial Body & Sensory Profile */}
              <div className="md:w-2/3 space-y-8 text-[var(--fruit-text)]">
                <p className="font-serif text-2xl md:text-3xl leading-relaxed text-[var(--fruit-text)] font-light">
                  &ldquo;{fruit.description}&rdquo;
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6">
                  <div className="p-6 rounded-2xl bg-[var(--fruit-surface-elevated)] border border-[var(--fruit-text)]/10">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--fruit-primary)] block mb-1">
                      TACTILE PALATE
                    </span>
                    <h3 className="font-serif text-xl italic text-[var(--fruit-text)] mb-2">
                      {fruit.tastingNotes && fruit.tastingNotes.length > 0
                        ? fruit.tastingNotes.join(" • ")
                        : "Silken, Fibreless Emulsion"}
                    </h3>
                    <p className="text-sm font-sans text-[var(--fruit-text-muted)] leading-relaxed">
                      Unlike commercial hybrid varietals, authentic {fruit.name}{" "}
                      contains zero stringy fiber, presenting a dense,
                      custard-like texture that melts immediately at oral body
                      temperature.
                    </p>
                  </div>

                  <div className="p-6 rounded-2xl bg-[var(--fruit-surface-elevated)] border border-[var(--fruit-text)]/10">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--fruit-secondary)] block mb-1">
                      CULINARY PROFILE
                    </span>
                    <h3 className="font-serif text-xl italic text-[var(--fruit-text)] mb-2">
                      {fruit.culinaryPairings &&
                      fruit.culinaryPairings.length > 0
                        ? fruit.culinaryPairings.join(", ")
                        : "Terpenes & Lactones"}
                    </h3>
                    <p className="text-sm font-sans text-[var(--fruit-text-muted)] leading-relaxed">
                      {fruit.storageTip
                        ? fruit.storageTip
                        : "High concentrations of cis-ocimene and delta-3-carene produce an unmistakable intoxicating perfume that carries floral, honeyed, and pine-resinous overtones."}
                    </p>
                  </div>
                </div>

                <div className="p-8 rounded-2xl bg-gradient-to-br from-[var(--fruit-surface-elevated)] via-[var(--fruit-surface)] to-[color-mix(in_srgb,var(--fruit-secondary)_8%,var(--fruit-surface))] border border-[var(--fruit-accent)]/35 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">

                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--fruit-primary)] block mb-1">
                      SPECIMEN IDENTIFIER
                    </span>
                    <div className="font-serif italic text-2xl text-[var(--fruit-text)]">
                      {fruit.name} // {fruit.botanicalName}
                    </div>
                    <p className="font-mono text-xs text-[var(--fruit-text-muted)] mt-1">
                      Slug: {fruit.id} • Authenticated Botanical Record
                    </p>
                  </div>

                  <motion.button
                    onClick={() =>
                      window.scrollTo({
                        top: window.innerHeight * 0.75,
                        behavior: "smooth",
                      })
                    }
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: "spring", ...SPRING_PHYSICS }}
                    className="px-6 py-3 rounded-full bg-[var(--fruit-primary)] text-white font-mono text-xs uppercase tracking-wider font-semibold shadow-md hover:opacity-90 transition-opacity cursor-pointer shrink-0"
                  >
                    Telemetry Specs
                  </motion.button>
                </div>
              </div>
            </div>
          </section>
        </>
      )}
    </RootLayout>
  );

  // return <Fruititionary />;
};

export default App;
