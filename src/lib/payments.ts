/** Browser-safe payment public keys only. Secrets live on the backend. */
export const paystackPublicKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || "";
export const flutterwavePublicKey = process.env.NEXT_PUBLIC_FLUTTERWAVE_PUBLIC_KEY || "";

/** Funding rails. Glowbe wallets stay in our DB; gateways only collect into the master settlement account. */
export const FUNDING_PROVIDERS = {
  NGN: ["paystack", "flutterwave"] as const,
  USD: ["paystack", "flutterwave"] as const,
} as const;
