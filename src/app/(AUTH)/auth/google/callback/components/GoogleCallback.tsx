"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { notifyUserUpdated, saveSession, type CurrentUser } from "@/src/lib/auth-api";

export default function GoogleCallback() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState("");

  useEffect(() => {
    const accessToken = params.get("accessToken") || "";
    const refreshToken = params.get("refreshToken") || "";
    const next = params.get("next") || "/dashboard";
    const err = params.get("error") || "";

    if (err) {
      setError(err);
      return;
    }
    if (!accessToken || !refreshToken) {
      setError("Google sign-in did not return a session. Try again.");
      return;
    }

    saveSession(accessToken, refreshToken);

    (async () => {
      try {
        const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3003";
        const response = await fetch(`${api}/api/auth/me`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        const payload = (await response.json()) as { success?: boolean; data?: { user?: CurrentUser } };
        const user = payload.data?.user;
        if (user) notifyUserUpdated(user);
        const requested = next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
        const identityDone = Boolean(user?.identity_submitted_at);
        const onboarding =
          requested === "/verify-identity" || requested.startsWith("/verify-identity");
        const destination = !user
          ? requested
          : identityDone
            ? onboarding
              ? "/dashboard"
              : requested
            : "/verify-identity";
        router.replace(destination);
      } catch {
        router.replace(next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");
      }
    })();
  }, [params, router]);

  if (error) {
    return (
      <div>
        <h1 className="text-[28px] font-bold tracking-tight text-foreground">Google sign-in failed</h1>
        <p className="mt-2 text-[14px] text-red-600">{error}</p>
        <button
          type="button"
          onClick={() => router.push("/login")}
          className="btn-primary mt-6 w-full rounded-xl px-4 py-3.5 text-sm font-semibold"
        >
          Back to login
        </button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-[28px] font-bold tracking-tight text-foreground">Signing you in</h1>
      <p className="mt-2 text-[14px] text-muted">Finishing Google sign-in...</p>
    </div>
  );
}
