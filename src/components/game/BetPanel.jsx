import { MINE_OPTIONS } from "@/lib/mines.js";
import { cn } from "@/lib/utils";

export default function BetPanel({
  phase,
  bet,
  setBet,
  mines,
  setMines,
  balance,
  multiplier,
  nextMultiplier,
  profit,
  onStart,
  onCashout,
  onReset,
}) {
  const isIdle = phase === "idle" || phase === "busted" || phase === "cashed";

  return (
    <div className="w-full max-w-[420px] mx-auto space-y-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
      <div className="flex items-center justify-between text-sm">
        <span className="text-[var(--muted)]">Баланс</span>
        <span className="font-mono font-semibold text-[var(--accent)]">
          {balance.toLocaleString()} ₡
        </span>
      </div>

      <label className="block">
        <span className="text-xs uppercase tracking-widest text-[var(--muted)]">Ставка</span>
        <div className="mt-1 flex gap-2">
          <input
            type="number"
            min={1}
            value={bet}
            disabled={!isIdle}
            onChange={(e) => setBet(Math.max(1, Number(e.target.value) || 1))}
            className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 py-2 font-mono outline-none focus:border-[var(--accent)] disabled:opacity-50"
          />
          <button
            type="button"
            disabled={!isIdle}
            onClick={() => setBet((b) => Math.max(1, Math.floor(b / 2)))}
            className="rounded-lg border border-[var(--line)] px-3 text-sm disabled:opacity-50"
          >
            ½
          </button>
          <button
            type="button"
            disabled={!isIdle}
            onClick={() => setBet((b) => Math.min(balance || 1, b * 2))}
            className="rounded-lg border border-[var(--line)] px-3 text-sm disabled:opacity-50"
          >
            2×
          </button>
        </div>
      </label>

      <div>
        <span className="text-xs uppercase tracking-widest text-[var(--muted)]">Мины</span>
        <div className="mt-1 grid grid-cols-5 gap-2">
          {MINE_OPTIONS.map((m) => (
            <button
              key={m}
              type="button"
              disabled={!isIdle}
              onClick={() => setMines(m)}
              className={cn(
                "rounded-lg border py-2 text-sm font-semibold transition",
                mines === m
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)]"
                  : "border-[var(--line)] text-[var(--muted)] hover:border-[var(--accent)]",
                !isIdle && "opacity-50"
              )}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 rounded-xl bg-[var(--bg)] p-3">
        <div>
          <div className="text-xs uppercase tracking-widest text-[var(--muted)]">Текущий</div>
          <div className="font-mono text-lg">{multiplier.toFixed(2)}×</div>
        </div>
        <div>
          <div className="text-xs uppercase tracking-widest text-[var(--muted)]">Следующий</div>
          <div className="font-mono text-lg text-[var(--accent)]">{nextMultiplier.toFixed(2)}×</div>
        </div>
      </div>

      {isIdle ? (
        <button
          type="button"
          onClick={onStart}
          disabled={bet < 1 || bet > balance}
          className="w-full rounded-xl bg-[var(--accent)] py-3 font-semibold text-[var(--on-accent)] transition active:scale-[0.98] disabled:opacity-50"
        >
          {phase === "idle" ? "Играть" : "Ещё раз"}
        </button>
      ) : (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCashout}
            disabled={multiplier <= 1}
            className="flex-1 rounded-xl bg-[var(--success)] py-3 font-semibold text-[var(--on-accent)] transition active:scale-[0.98] disabled:opacity-50"
          >
            Забрать {profit > 0 ? `+${profit} ₡` : ""}
          </button>
          <button
            type="button"
            onClick={onReset}
            className="rounded-xl border border-[var(--line)] px-4 text-sm text-[var(--muted)]"
          >
            Сброс
          </button>
        </div>
      )}
    </div>
  );
}
