import React from "react";
import { motion, type Variants } from "motion/react";

const fillVariants: Variants = {
    rest: {
        scale: 0,
        opacity: 0,
    },
    hover: {
        scale: 2.5,
        opacity: 1,
        transition: {
            duration: 0.55,
            ease: [0.22, 1, 0.36, 1],
        },
    },
};

export function Card({
    accentColor = "#FF9F1C",
    secondaryColor,
    hoverShadowColor,
    onClick,
    children,
}: {
    accentColor?: string;
    secondaryColor?: string;
    hoverShadowColor?: string;
    image?: string;
    onClick?: React.MouseEventHandler<HTMLDivElement>;
    children?: React.ReactNode;
}) {
    const shadowColor = hoverShadowColor || accentColor;
    return (
        <motion.div
            initial="rest"
            whileHover="hover"
            animate="rest"
            onClick={onClick}
            style={
                {
                    "--card-accent": accentColor,
                    "--card-secondary": secondaryColor || accentColor,
                } as React.CSSProperties
            }
            className="group relative overflow-hidden rounded-4xl border-dashed border-8 border-(--card-accent) bg-neutral-950 p-6 min-h-48 cursor-pointer select-none"
        >
            <motion.span
                variants={fillVariants}
                style={{ backgroundColor: accentColor }}
                className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full aspect-square rounded-full will-change-transform"
            />
            <div className="relative z-10 transition-colors text-(--card-accent) duration-300 group-hover:text-white">
                {children}
            </div>
        </motion.div>
    );
}

export default Card;
