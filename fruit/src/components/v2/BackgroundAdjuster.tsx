import React, { useRef } from "react";

interface BackgroundAdjusterProps {
  value: number; // 0 (bottom / light) -> 1 (top / dark)
  onChange: (next: number) => void;
  primaryColor: string;
  secondaryColor: string;
  isInteractive: boolean;
}

export const BackgroundAdjuster: React.FC<BackgroundAdjusterProps> = ({
  value,
  onChange,
  primaryColor,
  secondaryColor,
  isInteractive,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);

  const updateFromClientY = (clientY: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    // 1 at top (dark), 0 at bottom (light)
    const ratio = 1 - (clientY - rect.top) / rect.height;
    onChange(Math.min(1, Math.max(0, ratio)));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isInteractive) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientY(e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isInteractive || !e.currentTarget.hasPointerCapture(e.pointerId)) {
      return;
    }
    updateFromClientY(e.clientY);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!isInteractive) return;
    if (e.key === "ArrowUp" || e.key === "ArrowRight") {
      e.preventDefault();
      onChange(Math.min(1, value + 0.05));
    } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
      e.preventDefault();
      onChange(Math.max(0, value - 0.05));
    }
  };

  const fillPercent = Math.round(value * 100);
  const topPercent = (1 - value) * 100;

  return (
    <div
      ref={trackRef}
      role="slider"
      tabIndex={isInteractive ? 0 : -1}
      aria-label="Background tone adjuster"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={fillPercent}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onKeyDown={handleKeyDown}
      className={`${
        isInteractive ? "pointer-events-auto" : "pointer-events-none"
      } relative h-full w-full min-h-24 select-none touch-none cursor-ns-resize`}
    >
      {/* Vertical Pill Track with Bottom-Up Fill */}
      <div className="relative h-full w-full rounded-xl border border-black/15 bg-[#FAF6F0]/80 overflow-hidden">
        <div
          style={{
            height: `${fillPercent}%`,
            backgroundColor: primaryColor,
          }}
          className="absolute bottom-0 left-0 right-0 w-full"
        />
      </div>

      {/* Horizontal Stem + Pin Knob */}
      <div
        style={{ top: `${topPercent}%` }}
        className="pointer-events-none absolute left-0 right-0 -translate-y-1/2 flex items-center"
      >
        <div
          style={{ backgroundColor: secondaryColor }}
          className="h-0.5 w-full rounded-full"
        />
        <div
          style={{
            backgroundColor: secondaryColor,
            borderColor: "#FAF6F0",
          }}
          className="h-4 w-5 -mr-2.5 shrink-0 rounded-full border-2 shadow-sm"
        />
      </div>
    </div>
  );
};

export default BackgroundAdjuster;
