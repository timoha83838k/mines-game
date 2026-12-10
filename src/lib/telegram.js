// Тонкая обёртка над window.Telegram.WebApp с безопасными фолбэками,
// чтобы приложение не падало при открытии в обычном браузере.

export function getTg() {
  return typeof window !== "undefined" ? window.Telegram?.WebApp : null;
}

export function initTelegram() {
  const tg = getTg();
  if (!tg) return null;
  try {
    tg.ready();
    tg.expand();
    tg.setHeaderColor?.("#0b0f14");
    tg.setBackgroundColor?.("#0b0f14");
  } catch (e) {
    console.warn("Telegram init failed", e);
  }
  return tg;
}

export function getTgUser() {
  const tg = getTg();
  return tg?.initDataUnsafe?.user || null;
}

export function hapticImpact(style = "light") {
  const tg = getTg();
  try {
    tg?.HapticFeedback?.impactOccurred?.(style);
  } catch {}
}

export function hapticNotify(type = "success") {
  const tg = getTg();
  try {
    tg?.HapticFeedback?.notificationOccurred?.(type);
  } catch {}
}
