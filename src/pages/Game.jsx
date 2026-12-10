import { useMemo, useState } from "react";
import Board from "@/components/game/Board.jsx";
import BetPanel from "@/components/game/BetPanel.jsx";
import {
  GRID_SIZE,
  MINES_DEFAULT,
  generateMines,
  multiplierFor,
  payout,
} from "@/lib/mines.js";
import { hapticImpact, hapticNotify, getTgUser } from "@/lib/telegram.js";

const START_BALANCE = 1000;

export default function Game() {
  const user = getTgUser();
  const [balance, setBalance] = useState(START_BALANCE);
  const [bet, setBet] = useState(50);
  const [mines, setMines] = useState(MINES_DEFAULT);

  const [phase, setPhase] = useState("idle"); // idle | playing | busted | cashed
  const [mineSet, setMineSet] = useState(new Set());
  const [cells, setCells] = useState({});

  const opened = useMemo(
    () => Object.values(cells).filter((s) => s === "safe").length,
    [cells]
  );

  const multiplier = multiplierFor(opened, mines);
  const nextMultiplierValue = multiplierFor(opened + 1, mines);
  const profit = opened > 0 ? payout(bet, multiplier) - bet : 0;

  function startGame() {
    if (bet < 1 || bet > balance) return;
    hapticImpact("medium");
    setBalance((b) => b - bet);
    setMineSet(generateMines(mines));
    setCells({});
    setPhase("playing");
  }

  function revealAllMines(set) {
    const revealed = {};
    set.forEach((i) => (revealed[i] = "mine"));
    setCells((c) => ({ ...c, ...revealed }));
  }

  function onCellClick(index) {
    if (phase !== "playing" || cells[index]) return;

    if (mineSet.has(index)) {
      hapticNotify("error");
      setCells((c) => ({ ...c, [index]: "mine" }));
      revealAllMines(mineSet);
      setPhase("busted");
      return;
    }

    hapticImpact("light");
    const next = { ...cells, [index]: "safe" };
    setCells(next);

    const safeOpened = Object.values(next).filter((s) => s === "safe").length;
    if (safeOpened === GRID_SIZE - mines) {
      const win = payout(bet, multiplierFor(safeOpened, mines));
      setBalance((b) => b + win);
      hapticNotify("success");
      setPhase("cashed");
    }
  }

  function cashout() {
    if (phase !== "playing" || opened === 0) return;
    const win = payout(bet, multiplier);
    setBalance((b) => b + win);
    revealAllMines(mineSet);
    hapticNotify("success");
    setPhase("cashed");
  }

  function reset() {
    setCells({});
    setMineSet(new Set());
    setPhase("idle");
  }

  return (
    <div className="min-h-full px-4 pt-6 pb-10">
      <header className="mx-auto mb-6 max-w-[420px]">
        <h1 className="text-center text-2xl font-bold tracking-tight">
          💣 Mines
        </h1>
        {user && (
          <p className="mt-1 text-center text-xs text-[var(--muted)]">
            {user.first_name} {user.last_name || ""} · @{user.username || "guest"}
          </p>
        )}
      </header>

      <Board
        cells={Object.fromEntries(
          Object.entries(cells).map(([k, v]) => [Number(k), v])
        )}
        onCellClick={onCellClick}
        disabled={phase !== "playing"}
      />

      <div className="mt-6">
        <BetPanel
          phase={phase}
          bet={bet}
          setBet={setBet}
          mines={mines}
          setMines={setMines}
          balance={balance}
          multiplier={multiplier}
          nextMultiplier={nextMultiplierValue}
          profit={profit}
          onStart={startGame}
          onCashout={cashout}
          onReset={reset}
        />
      </div>

      {phase === "busted" && (
        <p className="mt-4 text-center text-sm text-[var(--danger)]">
          💥 Бум! Вы подорвались на мине.
        </p>
      )}
      {phase === "cashed" && (
        <p className="mt-4 text-center text-sm text-[var(--success)]">
          ✅ Забрали {profit > 0 ? `+${profit} ₡` : "выигрыш"}!
        </p>
      )}
    </div>
  );
}
