"use client";

import { useEffect, useRef, useState } from "react";
import { fetchCurrentUser, fetchTwoFaStatus } from "@/src/lib/auth-api";
import { fetchPayoutAccounts, removePayoutAccount, setDefaultPayoutAccount } from "@/src/lib/settings-api";
import { Flag, type Currency } from "../../wallet/components/wallet-utils";
import { SetIcon } from "./icons";
import { IconBadge, Section } from "./ui";
import AddPayoutModal, { type PayoutAccount } from "./AddPayoutModal";
import RemovePayoutModal from "./RemovePayoutModal";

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
  const [accounts, setAccounts] = useState<PayoutAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [verifiedName, setVerifiedName] = useState("your verified name");
  const [adding, setAdding] = useState<Currency | null>(null);
  const [removing, setRemoving] = useState<PayoutAccount | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([fetchPayoutAccounts(), fetchCurrentUser()])
      .then(([data, user]) => {
        if (!active) return;
        setAccounts(data.accounts);
        if (user?.name?.trim()) setVerifiedName(user.name.trim());
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Could not load payout accounts.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function setDefault(id: string) {
    setError("");
    try {
      await setDefaultPayoutAccount(id);
      const data = await fetchPayoutAccounts();
      setAccounts(data.accounts);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update the default account.");
    }
  }

  async function remove(account: PayoutAccount, twoFaCode: string) {
    const status = await fetchTwoFaStatus().catch(() => ({ enabled: false }));
    const next = await removePayoutAccount(account.id, status.enabled ? twoFaCode : undefined);
    setAccounts(next);
    setRemoving(null);
  }

  return (
    <>
      <div className="divide-y divide-[#ECEEF2]">
        {error && <p className="py-3 text-[12px] text-[#DC2626]">{error}</p>}
        {GROUPS.map((group) => {
          const list = accounts.filter((a) => a.currency === group.currency);
          return (
            <Section key={group.currency} title={group.title} description={group.description}>
              <p className="flex items-center gap-2 text-[12px] font-semibold text-[#1B2430]">
                <Flag currency={group.currency} size={16} />
                {group.flagLabel}
              </p>
              <div className="mt-3 space-y-3">
                {loading ? <div className="h-16 animate-pulse rounded-xl bg-[#F8F9FB]" /> : null}
                {!loading && list.length === 0 ? (
                  <p className="rounded-xl bg-[#F8F9FB] px-4 py-3 text-[12px] text-[#667085]">No {group.currency} payout account yet.</p>
                ) : null}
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
                    <RowMenu account={a} onDefault={() => setDefault(a.id)} onRemove={() => setRemoving(a)} />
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
              `Account names must match your verified identity (${verifiedName}).`,
              "When two-factor authentication is on, adding or removing a payout account needs a code.",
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
            setAccounts((list) => [...list, account]);
            setAdding(null);
          }}
        />
      )}

      {removing && (
        <RemovePayoutModal
          account={removing}
          onClose={() => setRemoving(null)}
          onRemove={(code) => remove(removing, code)}
        />
      )}
    </>
  );
}
