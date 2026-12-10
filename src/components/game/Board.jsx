import Cell from "./Cell.jsx";
import { GRID_SIZE } from "@/lib/mines.js";

export default function Board({ cells, onCellClick, disabled }) {
  return (
    <div className="grid grid-cols-5 gap-2 w-full max-w-[420px] mx-auto">
      {Array.from({ length: GRID_SIZE }).map((_, i) => (
        <Cell
          key={i}
          index={i}
          state={cells[i] || "closed"}
          onClick={onCellClick}
          disabled={disabled}
        />
      ))}
    </div>
  );
}
