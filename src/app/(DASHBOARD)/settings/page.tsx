"use client";

import { useState } from "react";
import { Flag, type Currency } from "../wallet/components/wallet-utils";

type SettingsTab = "Profile" | "Security" | "Payout accounts" | "Notifications";

export default function SettingsPage() {
  const [tab, setTab] = useState<SettingsTab>("Profile");
  const [firstName, setFirstName] = useState("Isaac");
  const [lastName, setLastName] = useState("Adeyemi");
  const [email, setEmail] = useState("isaac.adeyemi@gmail.com");
  const [phone, setPhone] = useState("+234 803 214 4471");
  const [displayCurrency, setDisplayCurrency] = useState<Currency>("NGN");
  const [saved, setSaved] = useState(false);

  const initials = `${firstName.slice(0, 1)}${lastName.slice(0, 1)}`.toUpperCase() || "IA";

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function handleDiscard() {
    setFirstName("Isaac");
    setLastName("Adeyemi");
    setEmail("isaac.adeyemi@gmail.com");
    setPhone("+234 803 214 4471");
    setDisplayCurrency("NGN");
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight text-[#1B2430] sm:text-[24px]">
          Settings
        </h1>
        <p className="mt-1 text-[13px] text-[#8B93A1]">
          Manage your profile, security, payout accounts and notifications.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-6 border-b border-[#ECEEF2] text-[13px]">
        {(["Profile", "Security", "Payout accounts", "Notifications"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTab(item)}
            className={`pb-3 font-medium transition-colors ${
              tab === item
                ? "border-b-2 border-[#23406A] text-[#23406A]"
                : "text-[#8B93A1] hover:text-[#1B2430]"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {tab === "Profile" ? (
        <div className="divide-y divide-[#ECEEF2]">
          {/* Profile photo */}
          <section className="grid gap-4 py-6 lg:grid-cols-[260px_minmax(0,1fr)]">
            <div>
              <h2 className="text-[13px] font-semibold text-[#1B2430]">Profile photo</h2>
              <p className="mt-1 text-[12px] text-[#8B93A1]">
                Shown on your account and support conversations.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#23406A] text-[16px] font-semibold text-white">
                {initials}
              </span>
              <button
                type="button"
                className="rounded-lg border border-[#E7EAF0] bg-white px-3.5 py-2 text-[12px] font-medium text-[#1B2430] hover:bg-[#F8F9FB]"
              >
                Upload new photo
              </button>
              <button type="button" className="text-[12px] font-medium text-[#DC2626] hover:underline">
                Remove
              </button>
            </div>
          </section>

          {/* Personal information */}
          <section className="grid gap-4 py-6 lg:grid-cols-[260px_minmax(0,1fr)]">
            <div>
              <h2 className="text-[13px] font-semibold text-[#1B2430]">Personal information</h2>
              <p className="mt-1 text-[12px] text-[#8B93A1]">
                Keep these details accurate. They must match your verified identity.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-[12px] font-medium text-[#344054]">First name</span>
                <input
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#E7EAF0] bg-white px-3.5 py-2.5 text-[13px] text-[#1B2430] outline-none focus:border-[#23406A]"
                />
              </label>

              <label className="block">
                <span className="text-[12px] font-medium text-[#344054]">Last name</span>
                <input
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#E7EAF0] bg-white px-3.5 py-2.5 text-[13px] text-[#1B2430] outline-none focus:border-[#23406A]"
                />
              </label>

              <label className="block">
                <span className="flex items-center gap-2 text-[12px] font-medium text-[#344054]">
                  Email address
                  <span className="rounded-full bg-[#E7F6EC] px-2 py-0.5 text-[10px] font-medium text-[#16A34A]">
                    Verified
                  </span>
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#E7EAF0] bg-white px-3.5 py-2.5 text-[13px] text-[#1B2430] outline-none focus:border-[#23406A]"
                />
              </label>

              <label className="block">
                <span className="text-[12px] font-medium text-[#344054]">Phone number</span>
                <div className="mt-1.5 flex items-center gap-2 rounded-lg border border-[#E7EAF0] bg-white px-3.5 py-2.5 focus-within:border-[#23406A]">
                  <Flag currency="NGN" />
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-transparent text-[13px] text-[#1B2430] outline-none"
                  />
                </div>
              </label>

              <div className="sm:col-span-2">
                <span className="text-[12px] font-medium text-[#344054]">Country</span>
                <div className="mt-1.5 flex items-center justify-between rounded-lg border border-[#E7EAF0] bg-[#F8F9FB] px-3.5 py-2.5 text-[13px] text-[#667085]">
                  <span className="flex items-center gap-2">
                    <Flag currency="NGN" /> Nigeria
                  </span>
                  <span aria-hidden>🔒</span>
                </div>
                <p className="mt-1.5 text-[11px] text-[#8B93A1]">
                  Your country is set at sign-up and linked to your verification. Contact support to
                  change it.
                </p>
              </div>
            </div>
          </section>

          {/* Identity verification */}
          <section className="grid gap-4 py-6 lg:grid-cols-[260px_minmax(0,1fr)]">
            <div>
              <h2 className="text-[13px] font-semibold text-[#1B2430]">Identity verification</h2>
              <p className="mt-1 text-[12px] text-[#8B93A1]">
                Required before your first investment and any withdrawal.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D1FADF] bg-[#ECFDF3] px-4 py-3.5">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#16A34A]">
                  ✓
                </span>
                <div>
                  <p className="text-[13px] font-semibold text-[#166534]">You&apos;re verified</p>
                  <p className="text-[11px] text-[#15803D]">
                    Verified by Dojah on 12 Mar 2026 · BVN + selfie liveness check · Name matched:
                    Isaac Adeyemi
                  </p>
                </div>
              </div>
              <span className="text-[12px] font-medium text-[#16A34A]">Approved</span>
            </div>
          </section>

          {/* Display currency */}
          <section className="grid gap-4 py-6 lg:grid-cols-[260px_minmax(0,1fr)]">
            <div>
              <h2 className="text-[13px] font-semibold text-[#1B2430]">Display currency</h2>
              <p className="mt-1 text-[12px] text-[#8B93A1]">
                How prices and totals are shown across Glowbe Nexus.
              </p>
            </div>

            <div>
              <div className="grid gap-3 sm:grid-cols-2">
                {(
                  [
                    {
                      id: "NGN" as const,
                      title: "Nigerian Naira (NGN)",
                      sub: "Detected from your location",
                    },
                    {
                      id: "USD" as const,
                      title: "US Dollar (USD)",
                      sub: "Approximate conversions shown with ≈",
                    },
                  ] as const
                ).map((option) => {
                  const selected = displayCurrency === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setDisplayCurrency(option.id)}
                      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left transition-colors ${
                        selected
                          ? "border-[#23406A] bg-[#F4F7FB]"
                          : "border-[#E7EAF0] bg-white hover:bg-[#FAFBFD]"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Flag currency={option.id} />
                        <div>
                          <p className="text-[13px] font-medium text-[#1B2430]">{option.title}</p>
                          <p className="text-[11px] text-[#8B93A1]">{option.sub}</p>
                        </div>
                      </div>
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                          selected ? "border-[#23406A]" : "border-[#CBD5E1]"
                        }`}
                      >
                        {selected ? <span className="h-2 w-2 rounded-full bg-[#23406A]" /> : null}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2.5 text-[11px] text-[#8B93A1]">
                ⓘ This only changes how amounts are displayed. Your NGN and USD wallets and
                investments always stay in their own currency.
              </p>
            </div>
          </section>

          {/* Your data */}
          <section className="grid gap-4 py-6 lg:grid-cols-[260px_minmax(0,1fr)]">
            <div>
              <h2 className="text-[13px] font-semibold text-[#1B2430]">Your data</h2>
              <p className="mt-1 text-[12px] text-[#8B93A1]">
                Download a copy of your data or ask us to delete your account.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#ECEEF2] bg-white px-4 py-3.5">
                <div>
                  <p className="text-[13px] font-medium text-[#1B2430]">Export my data</p>
                  <p className="text-[11px] text-[#8B93A1]">We&apos;ll email you a download link</p>
                </div>
                <button
                  type="button"
                  className="rounded-lg border border-[#E7EAF0] bg-white px-3 py-1.5 text-[12px] font-medium text-[#1B2430] hover:bg-[#F8F9FB]"
                >
                  Request
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#FECACA] bg-[#FFF5F5] px-4 py-3.5">
                <div>
                  <p className="text-[13px] font-medium text-[#DC2626]">Delete account</p>
                  <p className="text-[11px] text-[#8B93A1]">
                    Includes your verification data at Dojah
                  </p>
                </div>
                <button
                  type="button"
                  className="px-2 py-1 text-[12px] font-medium text-[#DC2626] hover:underline"
                >
                  Request
                </button>
              </div>
            </div>
          </section>

          {/* Footer actions */}
          <div className="flex items-center justify-end gap-3 pt-6">
            {saved ? (
              <span className="mr-auto text-[12px] font-medium text-[#16A34A]">
                Changes saved
              </span>
            ) : null}
            <button
              type="button"
              onClick={handleDiscard}
              className="rounded-lg border border-[#E7EAF0] bg-white px-4 py-2 text-[13px] font-medium text-[#1B2430] hover:bg-[#F8F9FB]"
            >
              Discard
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="rounded-lg bg-[#23406A] px-5 py-2 text-[13px] font-medium text-white hover:bg-[#1B3354]"
            >
              Save changes
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-[#ECEEF2] bg-white p-6">
          <h2 className="text-[15px] font-semibold text-[#1B2430]">{tab}</h2>
          <p className="mt-1.5 text-[13px] text-[#667085]">
            Configure your {tab.toLowerCase()} preferences here when backend endpoints are connected.
          </p>
        </div>
      )}
    </div>
  );
}
