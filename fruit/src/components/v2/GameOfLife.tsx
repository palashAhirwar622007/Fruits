import React, { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import {
  createInitialGrid,
  GOL_COLS,
  stepGeneration,
  toggleCell,
  type Grid,
} from "./gameOfLifeLogic";

interface GameOfLifeProps {
  primaryColor: string;
  isInteractive: boolean;
}

const TICK_MS = 260;

export const GameOfLife: React.FC<GameOfLifeProps> = ({
  primaryColor,
  isInteractive,
}) => {
  const [grid, setGrid] = useState<Grid>(() => createInitialGrid());
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isRunning || !isInteractive) return;

    const timer = window.setInterval(() => {
      setGrid((prev) => stepGeneration(prev));
    }, TICK_MS);

    return () => window.clearInterval(timer);
  }, [isRunning, isInteractive]);

  const handleCellClick = (row: number, col: number) => {
    if (isRunning) return;
    setGrid((prev) => toggleCell(prev, row, col));
  };

  return (
    <div
      onMouseEnter={() => {
        if (isInteractive) setIsRunning(true);
      }}
      style={{ borderColor: primaryColor, backgroundColor: primaryColor }}
      className={`${
        isInteractive ? "pointer-events-auto" : "pointer-events-none"
      } h-full w-full rounded-2xl border-2 p-2 flex items-stretch gap-1.5 select-none`}
    >
      {/* Cellular Automata Grid */}
      <div
        style={{
          gridTemplateColumns: `repeat(${GOL_COLS}, minmax(0, 1fr))`,
          backgroundColor: primaryColor,
          borderColor: primaryColor,
        }}
        className="flex-1 grid gap-[1.5px] border-[1.5px] rounded-lg overflow-hidden"
      >
        {grid.map((rowArr, r) =>
          rowArr.map((isAlive, c) => (
            <button
              key={`${r}-${c}`}
              type="button"
              onClick={() => handleCellClick(r, c)}
              disabled={isRunning}
              aria-label={`Cell ${r + 1},${c + 1} ${isAlive ? "alive" : "dead"}`}
              style={{
                backgroundColor: isAlive ? primaryColor : "#FAF6F0",
              }}
              className={`w-full h-full transition-colors duration-100 ${
                isRunning
                  ? "cursor-default"
                  : "cursor-pointer hover:opacity-80"
              }`}
            />
          )),
        )}
      </div>

      {/* Right-Side Play / Pause Control Strip */}
      <div
        style={{ borderColor: primaryColor }}
        className="w-8 shrink-0 rounded-lg border-[1.5px] bg-[#FAF6F0] flex flex-col items-center justify-between py-2"
      >
        <button
          type="button"
          onClick={() => setIsRunning(true)}
          aria-label="Play Game of Life"
          title="Play"
          style={{
            color: primaryColor,
            backgroundColor: isRunning ? `${primaryColor}22` : "transparent",
          }}
          className="w-6 h-6 rounded-md flex items-center justify-center cursor-pointer transition-colors hover:opacity-80"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
        </button>

        <button
          type="button"
          onClick={() => setIsRunning(false)}
          aria-label="Pause Game of Life"
          title="Pause & Edit"
          style={{
            color: primaryColor,
            backgroundColor: !isRunning ? `${primaryColor}22` : "transparent",
          }}
          className="w-6 h-6 rounded-md flex items-center justify-center cursor-pointer transition-colors hover:opacity-80"
        >
          <Pause className="w-3.5 h-3.5 fill-current" />
        </button>
      </div>
    </div>
  );
};

export default GameOfLife;
