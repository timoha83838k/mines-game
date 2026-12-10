import { cn } from "@/lib/utils";

export default function Cell({ index, state, onClick, disabled }) {
  const isClosed = state === "closed";
  const isMine = state === "mine";
  const isSafe = state === "safe";

  return (
    <button
      type="button"
      onClick={() => onClick(index)}
      disabled={disabled || !isClosed}
      className={cn(
        "relative aspect-square w-full rounded-xl border transition-all duration-150 select-none",
        "flex items-center justify-center text-xl font-bold",
        isClosed &&
          "bg-[var(--surface-2)] border-[var(--line)] hover:border-[var(--accent)] hover:bg-[var(--surface)] active:scale-95",
        isSafe &&
          "bg-[color-mix(in_srgb,var(--success)_18%,var(--surface))] border-[var(--success)] scale-[0.98]",
        isMine &&
          "bg-[color-mix(in_srgb,var(--danger)_22%,var(--surface))] border-[var(--danger)]",
        disabled && isClosed && "opacity-60"
      )}
    >
      {isSafe && <span className="text-[var(--success)]">💎</span>}
      {isMine && <span>💣</span>}
    </button>
  );
}
