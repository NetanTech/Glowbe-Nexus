import { apiFetch, notifyUserUpdated, readAccessToken, type CurrentUser } from "@/src/lib/auth-api";

export type DisplayCurrency = "NGN" | "USD";

export const DISPLAY_CURRENCY_KEY = "glowbe_display_currency";
export const DISPLAY_CURRENCY_EVENT = "glowbe:display-currency";
export const FX_RATE_EVENT = "glowbe:fx-rate";
export const DEFAULT_USD_NGN_RATE = 1452.3;

let liveUsdNgnRate = DEFAULT_USD_NGN_RATE;

export function isDisplayCurrency(value: unknown): value is DisplayCurrency {
  return value === "NGN" || value === "USD";
}

export function getDisplayCurrency(): DisplayCurrency {
  if (typeof window === "undefined") return "NGN";
  const raw = localStorage.getItem(DISPLAY_CURRENCY_KEY);
  return raw === "USD" ? "USD" : "NGN";
}

export function getUsdNgnRate() {
  return liveUsdNgnRate;
}

export function applyDisplayCurrency(currency: DisplayCurrency) {
  if (typeof window === "undefined") return;
  localStorage.setItem(DISPLAY_CURRENCY_KEY, currency);
  window.dispatchEvent(new CustomEvent<DisplayCurrency>(DISPLAY_CURRENCY_EVENT, { detail: currency }));
}

export function setDisplayCurrency(currency: DisplayCurrency) {
  applyDisplayCurrency(currency);
  if (!readAccessToken()) return;
  void apiFetch<{ user: CurrentUser }>("/api/users/me/display-currency", {
    method: "PUT",
    body: { currency },
  })
    .then((payload) => {
      if (payload.data?.user) notifyUserUpdated(payload.data.user);
    })
    .catch(() => undefined);
}

export async function hydrateDisplayCurrency(user?: CurrentUser | null) {
  if (typeof window === "undefined") return getDisplayCurrency();
  const stored = localStorage.getItem(DISPLAY_CURRENCY_KEY);
  const local = isDisplayCurrency(stored) ? stored : null;
  const remote = isDisplayCurrency(user?.display_currency) ? user.display_currency : null;

  if (local) {
    applyDisplayCurrency(local);
    if (remote && remote !== local && readAccessToken()) {
      try {
        const payload = await apiFetch<{ user: CurrentUser }>("/api/users/me/display-currency", {
          method: "PUT",
          body: { currency: local },
        });
        if (payload.data?.user) notifyUserUpdated(payload.data.user);
      } catch {
        // Keep the browser preference if the account save fails.
      }
    }
    return local;
  }

  const next = remote || "NGN";
  applyDisplayCurrency(next);
  return next;
}

export async function loadUsdNgnRate() {
  try {
    const payload = await apiFetch<{ usdNgn: number }>("/api/fx");
    const rate = Number(payload.data?.usdNgn);
    if (Number.isFinite(rate) && rate > 0) {
      liveUsdNgnRate = rate;
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent<number>(FX_RATE_EVENT, { detail: rate }));
      }
    }
  } catch {
    // Keep the last known rate.
  }
  return liveUsdNgnRate;
}

export function convertAmount(value: number, from: DisplayCurrency, to: DisplayCurrency, rate = getUsdNgnRate()) {
  if (from === to) return value;
  return from === "USD" ? value * rate : value / rate;
}
