"use client";

import { useEffect, useRef, useState } from "react";
import { Flag, type Currency } from "../../wallet/components/wallet-utils";
import { SetIcon } from "./icons";
import { IconBadge, Section } from "./ui";
import AddPayoutModal, { type PayoutAccount } from "./AddPayoutModal";
import RemovePayoutModal from "./RemovePayoutModal";

const INITIAL_ACCOUNTS: PayoutAccount[] = [
  { id: "a1", currency: "NGN", kind: "bank", label: "GTBank · •••• 2290", detail: "Isaac Adeyemi · Savings · added 12 Mar 2026", isDefault: true },
  { id: "a2", currency: "NGN", kind: "bank", label: "Access Bank · •••• 0815", detail: "Isaac Adeyemi · Current · added 02 Jun 2026" },
  {
    id: "a3",
    currency: "USD",
    kind: "bank",
    label: "Chase Bank · Checking •••• 6620",
    detail: "Isaac Adeyemi · ACH · added 20 Nov 2026",
    isDefault: true,
    pendingWithdrawal: { amount: "$1,500.00", reference: "WDR-55K90T2A", status: "Under review" },
  },
  { id: "a4", currency: "USD", kind: "paypal", label: "PayPal · i•••••i@gmail.com", detail: "Isaac Adeyemi · added 04 Aug 2026" },
];

const GROUPS: { currency: Currency; title: string; description: string; flagLabel: string; addLabel: string }[] = [
  {
    currency: "NGN",
    title: "NGN payout accounts",
    description: "Used for withdrawals from your NGN wallet. Paid out via Paystack or Flutterwave.",
    flagLabel: "Nigerian Naira",
    addLabel: "Add NGN bank account",
  },
  {
    currency: "USD",
    title: "USD payout accounts",
    description: "Used for withdrawals from your USD wallet. Settled in US dollars.",
    flagLabel: "US Dollar",
    addLabel: "Add USD bank account or PayPal",
  },
];

function RowMenu({ account, onDefault, onRemove }: { account: PayoutAccount; onDefault: () => void; onRemove: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const item = "block w-full px-3.5 py-2 text-left text-[12px] hover:bg-[#F8F9FB]";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={`Options for ${account.label}`}
        aria-expanded={open}
        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E7EAF0] text-[#475467] hover:bg-[#F8F9FB]"
      >
        <SetIcon name="more" size={16} />
      </button>
      {open && (
        <div className="absolute right-0 top-10 z-20 w-44 overflow-hidden rounded-xl border border-[#ECEEF2] bg-white py-1 shadow-lg">
          {!account.isDefault && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onDefault();
              }}
              className={`${item} text-[#1B2430]`}
            >
              Set as default
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onRemove();
            }}
            className={`${item} text-[#DC2626]`}
          >
            Remove account
          </button>
        </div>
      )}
    </div>
  );
}

export default function PayoutTab() {
  const [accounts, setAccounts] = useState(INITIAL_ACCOUNTS);
  const [adding, setAdding] = useState<Currency | null>(null);
  const [removing, setRemoving] = useState<PayoutAccount | null>(null);

  function setDefault(id: string, currency: Currency) {
    setAccounts((list) => list.map((a) => (a.currency === currency ? { ...a, isDefault: a.id === id } : a)));
  }

  function remove(account: PayoutAccount) {
    setAccounts((list) => {
      const rest = list.filter((a) => a.id !== account.id);
      if (!account.isDefault) return rest;
      const nextDefault = rest.find((a) => a.currency === account.currency);
      return rest.map((a) => (a === nextDefault ? { ...a, isDefault: true } : a));
    });
    setRemoving(null);
  }

  return (
    <>
      <div className="divide-y divide-[#ECEEF2]">
        {GROUPS.map((group) => {
          const list = accounts.filter((a) => a.currency === group.currency);
          return (
            <Section key={group.currency} title={group.title} description={group.description}>
              <p className="flex items-center gap-2 text-[12px] font-semibold text-[#1B2430]">
                <Flag currency={group.currency} size={16} />
                {group.flagLabel}
              </p>
              <div className="mt-3 space-y-3">
                {list.map((a) => (
                  <div key={a.id} className="flex items-center justify-between gap-3 rounded-xl border border-[#ECEEF2] bg-white px-4 py-3.5">
                    <div className="flex min-w-0 items-center gap-3">
                      <IconBadge name={a.kind === "paypal" ? "card" : "bank"} />
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-2 text-[13px] font-medium text-[#1B2430]">
                          {a.label}
                          {a.isDefault && (
                            <span className="rounded-full bg-[#EAF1FB] px-2 py-0.5 text-[10px] font-medium text-[#23406A]">Default</span>
                          )}
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#E7F6EC] px-2 py-0.5 text-[10px] font-medium text-[#16A34A]">
                            <SetIcon name="checkCircle" size={11} />
                            Name matched
                          </span>
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#8B93A1]">{a.detail}</p>
                      </div>
                    </div>
                    <RowMenu account={a} onDefault={() => setDefault(a.id, a.currency)} onRemove={() => setRemoving(a)} />
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => setAdding(group.currency)}
                  className="flex w-full items-center gap-2 rounded-xl border border-dashed border-[#D0D5DD] px-4 py-3.5 text-[12px] font-medium text-[#23406A] hover:bg-[#FAFBFD]"
                >
                  <SetIcon name="plusCircle" size={16} />
                  {group.addLabel}
                </button>
              </div>
            </Section>
          );
        })}

        <Section title="Security" description="How we protect your payout details.">
          <ul className="space-y-2.5 rounded-xl bg-[#F8F9FB] p-4 text-[12px] text-[#475467]">
            {[
              "Account names must match your verified identity (Isaac Adeyemi).",
              "Adding, editing or removing a payout account needs a two-factor code.",
              "Bank details are encrypted, and we'll email you whenever they change.",
            ].map((line) => (
              <li key={line} className="flex items-start gap-2.5">
                <SetIcon name="shield" size={15} className="mt-px shrink-0 text-[#667085]" />
                {line}
              </li>
            ))}
          </ul>
        </Section>
      </div>

      {adding && (
        <AddPayoutModal
          currency={adding}
          onClose={() => setAdding(null)}
          onAdd={(account) => {
            setAccounts((list) => {
              const first = !list.some((a) => a.currency === account.currency);
              return [...list, { ...account, id: `a${Date.now()}`, isDefault: first }];
            });
            setAdding(null);
          }}
        />
      )}

      {removing && <RemovePayoutModal account={removing} onClose={() => setRemoving(null)} onRemove={() => remove(removing)} />}
    </>
  );
}
