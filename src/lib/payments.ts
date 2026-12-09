/** Browser-safe payment public keys only. Secrets live on the backend. */
export const paystackPublicKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || "";
export const flutterwavePublicKey = process.env.NEXT_PUBLIC_FLUTTERWAVE_PUBLIC_KEY || "";

/** Funding rails from the PRD. Glowbe wallets stay in our DB; these only collect money. */
export const FUNDING_PROVIDERS = {
  NGN: ["paystack", "flutterwave", "moniepoint"] as const,
  USD: ["paypal", "stripe"] as const,
} as const;
