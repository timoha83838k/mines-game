// Логика игры Mines (казино-стиль).
// Чистые функции — легко тестировать и менять баланс.

export const GRID_SIZE = 25; // 5x5
export const MINES_DEFAULT = 3;

// Допустимые количества мин (как в популярных ботах)
export const MINE_OPTIONS = [1, 3, 5, 10, 24];

// House edge ~3% — множители чуть ниже «честных»
const HOUSE_EDGE = 0.97;

function comb(n, k) {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return r;
}

export function multiplierFor(opened, mines) {
  if (opened <= 0) return 1;
  const fair = comb(GRID_SIZE, opened) / comb(GRID_SIZE - mines, opened);
  return Math.max(1, +(fair * HOUSE_EDGE).toFixed(4));
}

export function nextMultiplier(opened, mines) {
  return multiplierFor(opened + 1, mines);
}

// Криптостойкий выбор позиций мин
export function generateMines(count, exclude = []) {
  const pool = [];
  for (let i = 0; i < GRID_SIZE; i++) {
    if (!exclude.includes(i)) pool.push(i);
  }
  for (let i = pool.length - 1; i > 0; i--) {
    const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return new Set(pool.slice(0, count));
}

export function payout(bet, multiplier) {
  return Math.floor(bet * multiplier);
}
