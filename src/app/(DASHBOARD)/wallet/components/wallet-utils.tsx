import { DEFAULT_USD_NGN_RATE, getUsdNgnRate } from "@/src/lib/display-currency";

export type Currency = "NGN" | "USD";

export const CURRENCIES: Currency[] = ["NGN", "USD"];
export const SYMBOL: Record<Currency, string> = { NGN: "₦", USD: "$" };

// Fallback until /api/fx loads. convert() always uses the latest rate.
export const USD_NGN_RATE = DEFAULT_USD_NGN_RATE;

export const other = (c: Currency): Currency => (c === "NGN" ? "USD" : "NGN");

export function convert(value: number, from: Currency, to: Currency) {
  if (from === to) return value;
  const rate = getUsdNgnRate();
  return from === "USD" ? value * rate : value / rate;
}

export function formatMoney(value: number, currency: Currency) {
  return (
    SYMBOL[currency] +
    value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  );
}

// Demo only: your backend should generate real references.
export function makeReference(prefix: string) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const id = Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  return `${prefix}-${id}`;
}

/* ---------- amount input helpers ---------- */

export function cleanAmount(v: string) {
  let s = v.replace(/[^0-9.]/g, "");
  const parts = s.split(".");
  if (parts.length > 2) s = parts[0] + "." + parts.slice(1).join("");
  const [int, dec] = s.split(".");
  return dec === undefined ? int : `${int}.${dec.slice(0, 2)}`;
}

export function formatAmountInput(raw: string) {
  const [int, dec] = raw.split(".");
  const intPart = int ? Number(int).toLocaleString("en-US") : "";
  return dec === undefined ? intPart : `${intPart || "0"}.${dec}`;
}

export const toNumber = (raw: string) => Number(raw) || 0;

/* ---------- dates ---------- */

export function formatDisplayDate(d: Date) {
  const date = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const time = d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  return `${date} · ${time}`;
}

const WAT = "Africa/Lagos";

export const watTime = (d: Date) =>
  d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: WAT }) + " WAT";

export const watDateTime = (d: Date) =>
  d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: WAT }) +
  ", " +
  watTime(d);

/* ---------- misc ---------- */

export function downloadFile(filename: string, content: string, type = "text/plain;charset=utf-8;") {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function Flag({ currency, size = 22 }: { currency: Currency; size?: number }) {
  const background =
    currency === "NGN"
      ? "linear-gradient(90deg,#2E9B4F 0 33.3%,#fff 33.3% 66.6%,#2E9B4F 66.6% 100%)"
      : "repeating-linear-gradient(180deg,#D9453D 0 2px,#fff 2px 4px)";

  return (
    <span
      aria-hidden
      className="relative inline-block shrink-0 overflow-hidden rounded-full border border-black/5"
      style={{ width: size, height: size, background }}
    >
      {currency === "USD" && <span className="absolute left-0 top-0 h-1/2 w-1/2 bg-[#3C4B8A]" />}
    </span>
  );
}