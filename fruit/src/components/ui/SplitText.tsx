import React from "react";
import { motion, type Variants } from "motion/react";

interface SplitTextProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "span" | "div";
  splitBy?: "words" | "chars";
  className?: string;
  wordClassName?: string;
  delay?: number;
  stagger?: number;
  duration?: number;
  ease?: [number, number, number, number];
  viewportOnce?: boolean;
}

const DEFAULT_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const SplitText: React.FC<SplitTextProps> = ({
  text,
  as: Component = "span",
  splitBy = "words",
  className = "",
  wordClassName = "",
  delay = 0,
  stagger = 0.05,
  duration = 0.8,
  ease = DEFAULT_EASE,
  viewportOnce = true,
}) => {
  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: stagger,
        delayChildren: delay,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: {
      transform: "translateY(115%)",
      opacity: 0,
    },
    visible: {
      transform: "translateY(0%)",
      opacity: 1,
      transition: {
        duration,
        ease,
      },
    },
  };

  const words = text.split(" ");

  return (
    <Component
      aria-label={text}
      className={`inline-block ${className}`}
    >
      <motion.span
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: viewportOnce, amount: 0.2 }}
        className="inline"
      >
        {words.map((word, wordIndex) => {
          if (splitBy === "chars") {
            const chars = Array.from(word);
            return (
              <span
                key={`${word}-${wordIndex}`}
                className={`inline-block whitespace-nowrap ${wordClassName}`}
              >
                {chars.map((char, charIndex) => (
                  <span
                    key={`${char}-${charIndex}`}
                    className="inline-block overflow-hidden align-top"
                  >
                    <motion.span
                      aria-hidden="true"
                      variants={itemVariants}
                      className="inline-block"
                    >
                      {char}
                    </motion.span>
                  </span>
                ))}
                {wordIndex < words.length - 1 && (
                  <span className="inline-block">&nbsp;</span>
                )}
              </span>
            );
          }

          // splitBy === "words"
          return (
            <React.Fragment key={`${word}-${wordIndex}`}>
              <span className={`inline-block overflow-hidden align-top ${wordClassName}`}>
                <motion.span
                  aria-hidden="true"
                  variants={itemVariants}
                  className="inline-block"
                >
                  {word}
                </motion.span>
              </span>
              {wordIndex < words.length - 1 && (
                <span className="inline-block">&nbsp;</span>
              )}
            </React.Fragment>
          );
        })}
      </motion.span>
    </Component>
  );
};