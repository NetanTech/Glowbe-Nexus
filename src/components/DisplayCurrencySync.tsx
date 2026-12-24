"use client";

import { useEffect } from "react";
import { fetchCurrentUser } from "@/src/lib/auth-api";
import { hydrateDisplayCurrency, loadUsdNgnRate } from "@/src/lib/display-currency";

export default function DisplayCurrencySync() {
  useEffect(() => {
    void loadUsdNgnRate();
    void fetchCurrentUser()
      .then((user) => hydrateDisplayCurrency(user))
      .catch(() => hydrateDisplayCurrency(null));
  }, []);

  return null;
}
