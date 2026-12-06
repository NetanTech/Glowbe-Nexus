"use client";

import { CURRENCIES, Flag, type Currency } from "./wallet-utils";

export default function CurrencyToggle({
  value,
  onChange,
}: {
  value: Currency;
  onChange: (c: Currency) => void;
}) {
  return (
    <div className="flex rounded-full bg-[#F2F4F7] p-1" role="tablist" aria-label="Currency">
      {CURRENCIES.map((c) => (
        <button
          key={c}
          type="button"
          role="tab"
          aria-selected={value === c}
          onClick={() => onChange(c)}
          className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-[12px] transition-colors sm:px-5 ${
            value === c ? "bg-white font-medium text-[#1B2430] shadow-sm" : "text-[#8B93A1]"
          }`}
        >
          <Flag currency={c} size={18} />
          {c}
        </button>
      ))}
    </div>
  );
}
