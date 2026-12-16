import React, { useId } from "react";
import { motion } from "motion/react";

interface VitaminCIndicatorProps {
  vitaminC: string;
  primaryColor: string;
  isVisible: boolean;
}

/** Extracts numeric mg value from a string like "36.4 mg / 100g", clamped to 0–100. */
const parseVitaminCPercent = (value: string): number => {
  const match = value.match(/(\d+(?:\.\d+)?)/);
  if (!match) return 0;
  const parsed = parseFloat(match[1]);
  return Math.min(100, Math.max(0, parsed));
};

// Bold hollow "C" path spanning y=10 (top) to y=100 (bottom) in a 100x110 viewBox
const LETTER_C_PATH =
  "M 82 26 C 74 15, 62 10, 49 10 C 26 10, 14 29, 14 55 C 14 81, 26 100, 49 100 C 62 100, 74 95, 82 84 L 70 72 C 64 79, 57 82, 49 82 C 37 82, 32 70, 32 55 C 32 40, 37 28, 49 28 C 57 28, 64 31, 70 38 Z";

export const VitaminCIndicator: React.FC<VitaminCIndicatorProps> = ({
  vitaminC,
  primaryColor,
  isVisible,
}) => {
  const clipId = useId();
  const fillPercent = parseVitaminCPercent(vitaminC);
  // Map 0–100% to the C's vertical span (y=100 at 0% up to y=10 at 100%)
  const targetY = 100 - (fillPercent / 100) * 90;

  return (
    <div
      className="h-20 w-20 md:h-24 md:w-24 shrink-0 flex items-center justify-center"
      aria-label={`Vitamin C level: ${fillPercent}% of 100mg`}
    >
      <svg
        viewBox="0 0 100 110"
        className="w-full h-full overflow-visible"
        role="img"
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <path d={LETTER_C_PATH} />
          </clipPath>
        </defs>

        {/* Subtle hollow interior */}
        <path d={LETTER_C_PATH} fill="#F3EFE6" />

        {/* Fluid fill clipped inside the hollow C */}
        <g clipPath={`url(#${clipId})`}>
          <motion.g
            initial={{ y: 105 }}
            animate={{ y: isVisible ? targetY : 105 }}
            transition={{
              duration: 1.15,
              delay: isVisible ? 0.15 : 0,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {/* Back wave layer */}
            <motion.path
              d="M 0 4 Q 25 -3, 50 4 T 100 4 T 150 4 T 200 4 L 200 120 L 0 120 Z"
              fill={primaryColor}
              fillOpacity={0.55}
              animate={{ x: [0, -100] }}
              transition={{
                duration: 3.4,
                repeat: Infinity,
                ease: "linear",
              }}
            />
            {/* Front wave layer */}
            <motion.path
              d="M 0 3 Q 25 9, 50 3 T 100 3 T 150 3 T 200 3 L 200 120 L 0 120 Z"
              fill={primaryColor}
              animate={{ x: [-100, 0] }}
              transition={{
                duration: 2.6,
                repeat: Infinity,
                ease: "linear",
              }}
            />
          </motion.g>
        </g>

        {/* Crisp outer outline of the hollow C */}
        <path
          d={LETTER_C_PATH}
          fill="none"
          stroke={primaryColor}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

export default VitaminCIndicator;
