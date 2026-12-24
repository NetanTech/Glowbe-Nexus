"use client";

import { useEffect, useState } from "react";
import {
  DISPLAY_CURRENCY_EVENT,
  FX_RATE_EVENT,
  getDisplayCurrency,
  getUsdNgnRate,
  type DisplayCurrency,
} from "@/src/lib/display-currency";

export function useDisplayCurrency() {
  const [currency, setCurrency] = useState<DisplayCurrency>("NGN");
  const [rate, setRate] = useState(getUsdNgnRate());

  useEffect(() => {
    setCurrency(getDisplayCurrency());
    setRate(getUsdNgnRate());
    const onCurrency = (e: Event) => {
      const next = (e as CustomEvent<DisplayCurrency>).detail;
      setCurrency(next === "USD" || next === "NGN" ? next : getDisplayCurrency());
    };
    const onRate = (e: Event) => setRate((e as CustomEvent<number>).detail);
    window.addEventListener(DISPLAY_CURRENCY_EVENT, onCurrency);
    window.addEventListener(FX_RATE_EVENT, onRate);
    return () => {
      window.removeEventListener(DISPLAY_CURRENCY_EVENT, onCurrency);
      window.removeEventListener(FX_RATE_EVENT, onRate);
    };
  }, []);

  return { currency, rate };
}
