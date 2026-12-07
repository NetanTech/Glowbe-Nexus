export type DisplayCurrency = "NGN" | "USD";

export const DISPLAY_CURRENCY_KEY = "glowbe_display_currency";
export const DISPLAY_CURRENCY_EVENT = "glowbe:display-currency";

export function getDisplayCurrency(): DisplayCurrency {
  if (typeof window === "undefined") return "NGN";
  const raw = localStorage.getItem(DISPLAY_CURRENCY_KEY);
  return raw === "USD" ? "USD" : "NGN";
}

export function setDisplayCurrency(currency: DisplayCurrency) {
  localStorage.setItem(DISPLAY_CURRENCY_KEY, currency);
  window.dispatchEvent(new CustomEvent<DisplayCurrency>(DISPLAY_CURRENCY_EVENT, { detail: currency }));
}
