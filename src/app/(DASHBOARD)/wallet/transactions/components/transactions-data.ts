import type { Currency } from "../../components/wallet-utils";
import type { IconName } from "../../components/icons";

export type TxKind = "topup" | "withdrawal" | "investment" | "maturity" | "course" | "mentorship";
export type TxStatus = "Successful" | "Under review" | "Failed" | "Paid";

export type WalletTx = {
  id: string;
  kind: TxKind;
  title: string;
  reference: string;
  detail: string;
  amount: number;
  balanceAfter: number | null;
  /** ISO date in WAT, e.g. 2026-11-24T14:32 */
  date: string;
  status: TxStatus;
  method: string;
  processor: string;
  gatewayRef: string;
  fee: number;
};

export const TODAY = "2026-11-24";

export const KIND_LABEL: Record<TxKind, string> = {
  topup: "Wallet top-up",
  withdrawal: "Withdrawal",
  investment: "Investment",
  maturity: "Maturity release",
  course: "Course",
  mentorship: "Mentorship",
};

export const KIND_ICON: Record<TxKind, IconName> = {
  topup: "plusCircle",
  withdrawal: "arrowDown",
  investment: "swap",
  maturity: "checkCircle",
  course: "id",
  mentorship: "share",
};

export const STATUS_STYLE: Record<TxStatus, string> = {
  Successful: "bg-[#E7F6EC] text-[#16A34A]",
  "Under review": "bg-[#FEF4E2] text-[#D97706]",
  Failed: "bg-[#FDECEC] text-[#DC2626]",
  Paid: "bg-[#E7F6EC] text-[#16A34A]",
};

const usd: WalletTx[] = [
  { id: "u1", kind: "topup", title: "Wallet top-up", reference: "DEP-8F3K21Q7", detail: "Card (Stripe)", amount: 2500, balanceAfter: 39313.28, date: "2026-11-24T14:32", status: "Successful", method: "Card · Visa •••• 4821", processor: "Processed by Stripe · USD", gatewayRef: "pi_3QJx9K2eZvKYlo2C", fee: 0 },
  { id: "u2", kind: "withdrawal", title: "Withdrawal to Chase •••• 6620", reference: "WDR-55K90T2A", detail: "Bank transfer", amount: -1500, balanceAfter: 35313.28, date: "2026-11-24T15:06", status: "Under review", method: "Bank · Chase •••• 6620", processor: "Payout via Wise · USD", gatewayRef: "wise_tr_88120443", fee: 0 },
  { id: "u3", kind: "investment", title: "Investment · Aggressive Growth", reference: "INV-26391", detail: "5 yrs", amount: -8000, balanceAfter: 36813.28, date: "2026-06-10T09:12", status: "Successful", method: "Wallet balance", processor: "Internal transfer · USD", gatewayRef: "int_inv_26391", fee: 0 },
  { id: "u4", kind: "course", title: "Course · Market Mastery", reference: "ORD-71820", detail: "6-month access", amount: -149, balanceAfter: 44813.28, date: "2026-05-28T18:40", status: "Successful", method: "Wallet balance", processor: "Internal transfer · USD", gatewayRef: "int_ord_71820", fee: 0 },
  { id: "u5", kind: "maturity", title: "Maturity release · Conservative", reference: "INV-21904", detail: "principal + growth", amount: 2975, balanceAfter: 44962.28, date: "2025-10-14T00:05", status: "Successful", method: "Investment payout", processor: "Internal transfer · USD", gatewayRef: "int_mat_21904", fee: 0 },
  { id: "u6", kind: "mentorship", title: "Mentorship · Group (monthly)", reference: "SUB-30418", detail: "renews 1 Dec", amount: -99, balanceAfter: 41987.28, date: "2026-11-01T07:00", status: "Successful", method: "Wallet balance", processor: "Subscription · USD", gatewayRef: "int_sub_30418", fee: 0 },
  { id: "u7", kind: "topup", title: "Wallet top-up", reference: "DEP-7H2M9DXA", detail: "PayPal", amount: 500, balanceAfter: null, date: "2026-10-30T11:21", status: "Failed", method: "PayPal · i••••••i@gmail.com", processor: "Processed by PayPal · USD", gatewayRef: "pp_9KD21LXA", fee: 0 },
  { id: "u8", kind: "withdrawal", title: "Withdrawal to PayPal", reference: "WDR-41C77P0B", detail: "PayPal", amount: -3000, balanceAfter: 42086.28, date: "2026-10-12T10:02", status: "Paid", method: "PayPal · i••••••i@gmail.com", processor: "Payout via PayPal · USD", gatewayRef: "pp_payout_41C77", fee: 0 },
  { id: "u9", kind: "topup", title: "Wallet top-up", reference: "DEP-2QW8LM4C", detail: "Card (Stripe)", amount: 4000, balanceAfter: 45086.28, date: "2026-10-03T08:45", status: "Successful", method: "Card · Visa •••• 4821", processor: "Processed by Stripe · USD", gatewayRef: "pi_3PZa1C2eZvKYlo9M", fee: 0 },
  { id: "u10", kind: "withdrawal", title: "Withdrawal to Chase •••• 6620", reference: "WDR-39A11K8D", detail: "Bank transfer", amount: -900, balanceAfter: 41086.28, date: "2026-09-02T09:44", status: "Failed", method: "Bank · Chase •••• 6620", processor: "Payout via Wise · USD", gatewayRef: "wise_tr_77102931", fee: 0 },
  { id: "u11", kind: "investment", title: "Investment · Balanced Growth", reference: "INV-24817", detail: "3 yrs", amount: -10000, balanceAfter: 41986.28, date: "2025-05-16T10:20", status: "Successful", method: "Wallet balance", processor: "Internal transfer · USD", gatewayRef: "int_inv_24817", fee: 0 },
  { id: "u12", kind: "withdrawal", title: "Withdrawal to PayPal", reference: "WDR-36Z02M4Q", detail: "PayPal", amount: -400, balanceAfter: 51986.28, date: "2026-08-18T16:21", status: "Paid", method: "PayPal · i••••••i@gmail.com", processor: "Payout via PayPal · USD", gatewayRef: "pp_payout_36Z02", fee: 0 },
];

const ngn: WalletTx[] = [
  { id: "n1", kind: "topup", title: "Wallet top-up", reference: "DEP-N5R21K8A", detail: "Bank transfer (Paystack)", amount: 42000, balanceAfter: 42000, date: "2026-11-20T09:41", status: "Successful", method: "Bank transfer · GTBank", processor: "Processed by Paystack · NGN", gatewayRef: "ps_ref_5R21K8A", fee: 0 },
  { id: "n2", kind: "course", title: "Course · Advanced Strategy", reference: "ORD-80233", detail: "Lifetime access", amount: -300000, balanceAfter: 0, date: "2026-09-14T12:10", status: "Successful", method: "Wallet balance", processor: "Internal transfer · NGN", gatewayRef: "int_ord_80233", fee: 0 },
  { id: "n3", kind: "topup", title: "Wallet top-up", reference: "DEP-N3X81PQ2", detail: "Card (Paystack)", amount: 300000, balanceAfter: 300000, date: "2026-09-14T12:02", status: "Successful", method: "Card · Mastercard •••• 1209", processor: "Processed by Paystack · NGN", gatewayRef: "ps_ref_3X81PQ2", fee: 0 },
  { id: "n4", kind: "withdrawal", title: "Withdrawal to GTBank •••• 0427", reference: "WDR-N8L20C1D", detail: "Bank transfer", amount: -50000, balanceAfter: null, date: "2026-08-02T15:30", status: "Failed", method: "Bank · GTBank •••• 0427", processor: "Payout via Paystack · NGN", gatewayRef: "ps_tr_8L20C1D", fee: 0 },
];

export const TRANSACTIONS: Record<Currency, WalletTx[]> = { USD: usd, NGN: ngn };

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatTxDate(iso: string) {
  const [day, time] = iso.split("T");
  const [y, m, d] = day.split("-");
  return `${d} ${MONTHS[Number(m) - 1]} ${y} · ${time}`;
}

export function daysAgo(iso: string) {
  const a = Date.UTC(...(iso.slice(0, 10).split("-").map(Number) as [number, number, number]));
  const b = Date.UTC(...(TODAY.split("-").map(Number) as [number, number, number]));
  return Math.round((b - a) / 86_400_000);
}
