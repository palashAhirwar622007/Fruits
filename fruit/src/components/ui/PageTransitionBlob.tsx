import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";

interface PageTransitionBlobProps {
  isTriggered: boolean;
  color: string;
  onCovered: () => void;
  onComplete: () => void;
}

const FLUID_COVER_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const DISSOLVE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const PageTransitionBlob: React.FC<PageTransitionBlobProps> = ({
  isTriggered,
  color,
  onCovered,
  onComplete,
}) => {
  const [isCovered, setIsCovered] = useState<boolean>(false);

  if (!isTriggered && !isCovered) {
    return null;
  }

  return (
    <AnimatePresence mode="wait">
      {!isCovered ? (
        // Phase 1: Fluid spiral-arc sweeping to the left and blooming over the entire page with 100% full opacity
        <div
          key="covering-container"
          className="fixed top-5 right-28 sm:right-36 md:right-44 pointer-events-none z-[100] overflow-visible"
        >
          <motion.div
            key="covering-blob"
            initial={{
              x: "0vw",
              y: "0vh",
              scale: 0,
              rotate: 0,
              opacity: 1,
              borderRadius: "50%",
            }}
            animate={{
              x: ["0vw", "-45vw", "-50vw"],
              y: ["0vh", "22vh", "45vh"],
              scale: [0, 20, 90],
              rotate: [0, -140, -280],
              opacity: 1,
              borderRadius: [
                "50%",
                "45% 55% 65% 35% / 42% 48% 52% 58%",
                "50%",
              ],
            }}
            transition={{
              duration: 0.72,
              times: [0, 0.45, 1],
              ease: FLUID_COVER_EASE,
            }}
            onAnimationComplete={() => {
              // Screen is 100% solidly engulfed -> load Fruititionary underneath
              onCovered();
              setIsCovered(true);
            }}
            style={{
              backgroundColor: color,
              width: "72px",
              height: "72px",
              transformOrigin: "center center",
            }}
            className="will-change-transform shadow-2xl"
          />
        </div>
      ) : (
        // Phase 2: Full-screen solid wash holds and dissolves away smoothly, revealing the loaded Fruititionary page
        <div
          key="revealing-container"
          className="fixed inset-0 pointer-events-none z-[100] overflow-hidden"
        >
          <motion.div
            key="revealing-curtain"
            initial={{
              opacity: 1,
              scale: 1,
            }}
            animate={{
              opacity: 0,
              scale: 1.05,
            }}
            transition={{
              duration: 0.48,
              ease: DISSOLVE_EASE,
            }}
            onAnimationComplete={() => {
              setIsCovered(false);
              onComplete();
            }}
            style={{
              backgroundColor: color,
            }}
            className="w-full h-full will-change-transform"
          />
        </div>
      )}
    </AnimatePresence>
  );
};

export default PageTransitionBlob;
