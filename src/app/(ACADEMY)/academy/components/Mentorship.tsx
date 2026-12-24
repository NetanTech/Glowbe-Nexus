"use client";

import { useEffect, useState } from "react";
import { fetchMentorshipTiers, type MentorshipTier } from "@/src/lib/mentorship-api";
import { convertAmount } from "@/src/lib/display-currency";
import { useDisplayCurrency } from "@/src/lib/use-display-currency";
import MentorshipCheckoutModal from "./MentorshipCheckoutModal";
import PrivateApplyModal from "./PrivateApplyModal";

const FALLBACK: MentorshipTier[] = [
  {
    id: "group",
    name: "Group Mentorship",
    billing: "monthly",
    price: 99,
    currency: "USD",
    consultationFee: null,
    linkLabel: "WhatsApp community",
    linkHost: "WhatsApp",
    benefits: [
      "Monthly subscription",
      "Access to the designated mentorship community",
      "Purchase and subscription status in your account",
    ],
    popular: false,
  },
  {
    id: "premium",
    name: "Premium Mentorship",
    billing: "monthly",
    price: 199,
    currency: "USD",
    consultationFee: null,
    linkLabel: "WhatsApp community",
    linkHost: "WhatsApp",
    benefits: [
      "Monthly subscription",
      "Access to the designated mentorship community",
      "Purchase and subscription status in your account",
    ],
    popular: false,
  },
  {
    id: "private",
    name: "Private Mentorship",
    billing: "application",
    price: null,
    currency: "USD",
    consultationFee: 50,
    linkLabel: "Calendly booking",
    linkHost: "Calendly",
    benefits: [
      "$50 non-refundable consultation",
      "Custom private mentorship after conversion",
      "Calendly scheduling link after payment",
    ],
    popular: true,
  },
];

function Chevron() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
      className="mt-[3px] shrink-0 text-white/80"
    >
      <path
        d="M4.5 2.5 8 6 4.5 9.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function priceParts(tier: MentorshipTier, display: "NGN" | "USD") {
  if (tier.billing === "application" || tier.price == null) {
    return { prefix: "", price: "Custom", period: "/month" };
  }
  const amount = convertAmount(tier.price, tier.currency, display);
  return {
    prefix: display === "USD" ? "$" : "₦",
    price: String(Math.round(amount)),
    period: "/Month",
  };
}

export default function Mentorship() {
  const [tiers, setTiers] = useState<MentorshipTier[]>(FALLBACK);
  const [checkout, setCheckout] = useState<MentorshipTier | null>(null);
  const [apply, setApply] = useState<MentorshipTier | null>(null);
  const { currency } = useDisplayCurrency();

  useEffect(() => {
    let cancelled = false;
    fetchMentorshipTiers()
      .then((rows) => {
        if (!cancelled && rows.length) setTiers(rows);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section
      id="mentorship"
      className="bg-black px-4 py-16 text-white sm:px-6 sm:py-20 md:px-8 md:py-24 lg:px-10 lg:py-28"
    >
      <div className="mx-auto w-full max-w-[932px]">
        <div className="mx-auto max-w-[720px] text-center">
          <p className="font-mono text-[13px] text-white">
            <span className="mr-2 inline-block h-[5px] w-[5px] rounded-full bg-white align-middle" />
            Mentorship
          </p>
          <h2 className="mt-2 text-balance text-[clamp(1.6rem,3.2vw,2rem)] font-medium leading-[1.15] tracking-[-0.04em] text-white">
            You don&apos;t have to figure everything out alone.
          </h2>
          <p className="mx-auto mt-4 max-w-[440px] text-[14px] leading-[20px] text-white/80">
            Explore mentorship options that give you a way to continue your financial market learning beyond
            self-paced course materials.
          </p>
        </div>

        <div className="mt-7 rounded-[28px] border border-white/15 p-2">
          <div className="grid gap-2 lg:grid-cols-3">
            {tiers.map((tier) => {
              const parts = priceParts(tier, currency);
              const cta = tier.billing === "application" ? "Apply" : "Subscribe";
              return (
                <article
                  key={tier.id}
                  className={`flex h-full flex-col rounded-[20px] border px-6 py-6 ${
                    tier.popular
                      ? "border-white/20 bg-[linear-gradient(135deg,#2e2e2e_0%,#161616_55%,#0b0b0b_100%)]"
                      : "border-white/15 bg-black"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 lg:min-h-[60px]">
                    <h3
                      className={`text-[20px] font-medium leading-[30px] tracking-[-0.02em] text-white ${
                        tier.popular ? "lg:max-w-[130px]" : ""
                      }`}
                    >
                      {tier.name}
                    </h3>
                    {tier.popular ? (
                      <span className="mt-[1px] shrink-0 rounded-full bg-[#2D4263] px-3 py-[5px] text-[12px] font-medium leading-[18px] text-white">
                        Most popular
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-8 flex h-10 items-center gap-1.5">
                    {parts.prefix ? (
                      <span className="text-[40px] font-medium leading-none tracking-[-0.03em] text-white">
                        {parts.prefix}
                      </span>
                    ) : null}
                    <span
                      className={`font-medium leading-none tracking-[-0.03em] text-white ${
                        parts.prefix ? "text-[40px]" : "text-[30px]"
                      }`}
                    >
                      {parts.price}
                    </span>
                    <span className="text-[14px] font-normal text-white/90">{parts.period}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      tier.billing === "application" ? setApply(tier) : setCheckout(tier)
                    }
                    className="mt-8 inline-flex h-10 w-full items-center justify-center rounded-[6px] bg-[#2B4470] text-[14px] font-normal text-white transition-colors hover:bg-[#345285]"
                  >
                    {cta}
                  </button>

                  <ul className="mt-6 space-y-[9px]">
                    {(tier.benefits.length ? tier.benefits : FALLBACK[0].benefits).map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2 text-[13px] font-medium leading-[18px] text-white/80"
                      >
                        <Chevron />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </div>
      </div>

      {checkout ? <MentorshipCheckoutModal tier={checkout} onClose={() => setCheckout(null)} /> : null}
      {apply ? <PrivateApplyModal tier={apply} onClose={() => setApply(null)} /> : null}
    </section>
  );
}
