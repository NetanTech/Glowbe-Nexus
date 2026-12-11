"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  USER_UPDATED_EVENT,
  clearSession,
  fetchCurrentUser,
  getCachedUser,
  type CurrentUser,
} from "@/src/lib/auth-api";
import {
  DISPLAY_CURRENCY_EVENT,
  getDisplayCurrency,
  setDisplayCurrency,
  type DisplayCurrency,
} from "@/src/lib/display-currency";
import { ChevronIcon, NigeraiFlagIcon, UsaFlagIcon } from "../../../public/svgs/svg";
import { panel } from "./ui";

function initialsFrom(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "JD";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function AccountMenu() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);
  const [currency, setCurrency] = useState<DisplayCurrency>("NGN");
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const apply = (user: CurrentUser | null) => {
      if (!user) {
        setFullName("");
        setEmail("");
        setPhoto(null);
        setVerified(false);
        return;
      }
      if (user.name?.trim()) setFullName(user.name.trim());
      setEmail(user.email || "");
      setPhoto(user.profile_picture || null);
      setVerified(Boolean(user.email_verified));
    };

    apply(getCachedUser());
    fetchCurrentUser().then(apply).catch(() => apply(null));
    setCurrency(getDisplayCurrency());

    const onUpdated = (e: Event) => apply((e as CustomEvent<CurrentUser>).detail);
    const onCurrency = (e: Event) => setCurrency((e as CustomEvent<DisplayCurrency>).detail);
    window.addEventListener(USER_UPDATED_EVENT, onUpdated);
    window.addEventListener(DISPLAY_CURRENCY_EVENT, onCurrency);
    return () => {
      window.removeEventListener(USER_UPDATED_EVENT, onUpdated);
      window.removeEventListener(DISPLAY_CURRENCY_EVENT, onCurrency);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function logout() {
    clearSession();
    setFullName("");
    setEmail("");
    setPhoto(null);
    setVerified(false);
    setOpen(false);
    router.push("/login");
  }

  function pickCurrency(next: DisplayCurrency) {
    setCurrency(next);
    setDisplayCurrency(next);
  }

  const initials = initialsFrom(fullName || "GN");

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full p-0.5 hover:bg-[#F2F4F7]"
      >
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="" className="h-10 w-10 rounded-full object-cover ring-1 ring-[#E7EAF0]" />
        ) : (
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1B2838] text-[13px] font-semibold text-white">
            {initials}
          </span>
        )}
        <ChevronIcon
          size={16}
          className={`mr-0.5 hidden text-[#98A2B3] transition-transform sm:block ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open ? (
        <div role="menu" className={`absolute right-0 z-50 mt-3 w-[300px] ${panel}`}>
          <div className="flex items-center gap-3.5 px-5 pb-4 pt-5">
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo} alt="" className="h-12 w-12 rounded-full object-cover" />
            ) : (
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#1B2838] text-[14px] font-semibold text-white">
                {initials}
              </span>
            )}
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 truncate text-[15px] font-semibold leading-5 text-[#101828]">
                {fullName}
                {verified ? (
                  <span
                    className="inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[#12B76A] text-white"
                    aria-label="Verified"
                  >
                    <svg width="10" height="10" viewBox="0 0 16 16" fill="none" aria-hidden>
                      <path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                ) : null}
              </p>
              {email ? <p className="mt-1 truncate text-[13px] leading-4 text-[#667085]">{email}</p> : null}
            </div>
          </div>

          <div className="border-y border-[#EAECF0] px-5 py-4">
            <p className="text-[12px] font-medium text-[#667085]">Display currency</p>
            <div className="mt-2.5 flex rounded-full bg-[#F2F4F7] p-1" role="group" aria-label="Display currency">
              {(["NGN", "USD"] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => pickCurrency(c)}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-full px-3 py-2 text-[13px] transition-colors ${
                    currency === c
                      ? "bg-white font-semibold text-[#101828] shadow-[0_1px_3px_rgba(16,24,40,0.1)]"
                      : "font-medium text-[#667085] hover:text-[#101828]"
                  }`}
                >
                  {c === "NGN" ? <NigeraiFlagIcon size={18} /> : <UsaFlagIcon size={18} />}
                  {c}
                </button>
              ))}
            </div>
            <p className="mt-2.5 text-[12px] leading-[18px] text-[#98A2B3]">
              Changes how amounts are shown, not your wallets.
            </p>
          </div>

          <div className="flex flex-col gap-0.5 px-2 py-2">
            <Link
              href="/settings?tab=profile"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] font-medium text-[#101828] hover:bg-[#F9FAFB]"
            >
              <UserIcon />
              Profile
            </Link>
            <Link
              href="/settings?tab=security"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] font-medium text-[#101828] hover:bg-[#F9FAFB]"
            >
              <ShieldIcon />
              Security &amp; 2FA
            </Link>
          </div>

          <div className="border-t border-[#EAECF0] px-2 py-2">
            <button
              type="button"
              role="menuitem"
              onClick={logout}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[14px] font-medium text-[#D92D20] hover:bg-[#FEF3F2]"
            >
              <LogoutIcon />
              Sign out
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function UserIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden className="text-[#667085]">
      <circle cx="8" cy="5.5" r="2.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M3.5 13c.6-2.2 2.3-3.5 4.5-3.5s3.9 1.3 4.5 3.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden className="text-[#667085]">
      <path d="M8 2 3 4v3.6c0 3 2.2 5 5 6.4 2.8-1.4 5-3.4 5-6.4V4L8 2Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M6.5 3H4A1.5 1.5 0 0 0 2.5 4.5v7A1.5 1.5 0 0 0 4 13h2.5M7 8h6.5M11 5.5 13.5 8 11 10.5"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
