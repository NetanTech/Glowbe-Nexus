"use client";

import { useRouter } from "next/navigation";
import Modal from "../../wallet/components/Modal";
import { formatMoney, type Currency } from "../../wallet/components/wallet-utils";
import type { Placement } from "../investments-data";

function formatVal(usd: number, currency: Currency) {
  return formatMoney(currency === "USD" ? usd : usd * 1580, currency);
}

function termYears(term: string) {
  const n = Number.parseInt(term, 10);
  return Number.isFinite(n) && n > 0 ? n : 1;
}

export default function MaturityReachedModal({
  placement,
  onClose,
}: {
  placement: Placement;
  onClose: () => void;
}) {
  const router = useRouter();
  const currency = placement.currency;
  const years = termYears(placement.term);
  const released = placement.projectedMaturityUsd || placement.currentUsd;
  const growth = Math.max(0, released - placement.principalUsd);
  const reference = `REL-${placement.id.replace(/\D/g, "") || "24817"}`;

  function go(path: string) {
    onClose();
    router.push(path);
  }

  return (
    <Modal label="Your investment has matured" onClose={onClose} width="max-w-[500px]">
      <div className="flex flex-col items-center gap-5">
        <span className="flex items-center justify-center rounded-full bg-[#E7F6EC] p-3.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/icons/money-receive.svg" alt="" width={32} height={32} />
        </span>

        <div className="w-full text-center">
          <h2 className="text-[24px] font-semibold leading-9 tracking-[-0.48px] text-black">
            Your investment has matured
          </h2>
          <p className="mt-1.5 text-[16px] leading-6 tracking-[-0.32px] text-[#6C6C6C]">
            {placement.name} reached its maturity date on {placement.maturity}. Your money is now
            in your available {currency} balance.
          </p>
        </div>

        <div className="w-full rounded-[10px] bg-[#F9F9F9] px-4 py-4">
          <dl className="space-y-3 text-[14px] leading-5 tracking-[-0.28px]">
            <div className="flex items-start justify-between gap-3">
              <dt className="text-[#6C6C6C]">Principal</dt>
              <dd className="text-right font-medium text-black">
                {formatVal(placement.principalUsd, currency)}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="text-[#6C6C6C]">
                Growth over {years} year{years === 1 ? "" : "s"}
              </dt>
              <dd className="text-right font-medium text-[#0F973D]">
                +{formatVal(growth, currency)}
              </dd>
            </div>
            <div className="border-t border-[#E7E7E7]" />
            <div className="flex items-start justify-between gap-3">
              <dt className="text-[#6C6C6C]">Released to wallet</dt>
              <dd className="text-right font-medium text-black">{formatVal(released, currency)}</dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="text-[#6C6C6C]">Reference</dt>
              <dd className="text-right font-medium text-black">{reference}</dd>
            </div>
          </dl>
        </div>

        <div className="flex w-full items-start gap-2.5 rounded-[10px] bg-[#EAECF0] px-3.5 py-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/icons/info-circle.svg"
            alt=""
            width={18}
            height={18}
            className="mt-0.5 shrink-0"
          />
          <p className="text-[12px] leading-5 tracking-[-0.24px] text-[#1E304C]">
            You can withdraw this amount or start a new investment at today&apos;s rates. Past
            performance is not a guarantee of future results.
          </p>
        </div>

        <div className="grid w-full grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => go("/wallet")}
            className="rounded-lg border-[1.5px] border-[#E7E7E7] bg-white px-6 py-3 text-[16px] font-medium tracking-[-0.32px] text-black transition-colors hover:bg-[#F9F9F9]"
          >
            Withdraw
          </button>
          <button
            type="button"
            onClick={() => go("/investments/new")}
            className="rounded-lg bg-[#2A446B] px-6 py-3 text-[16px] font-medium tracking-[-0.32px] text-white transition-colors hover:bg-[#1F3454]"
          >
            Invest again
          </button>
        </div>
      </div>
    </Modal>
  );
}
