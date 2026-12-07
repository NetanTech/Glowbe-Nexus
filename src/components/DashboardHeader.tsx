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

export default function DashboardHeader({ onMenuClick }: { onMenuClick: () => void }) {
  const router = useRouter();
  const [name, setName] = useState("Isaac");
  const [email, setEmail] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const apply = (user: CurrentUser | null) => {
      if (!user) return;
      const first = user.name?.trim().split(/\s+/)[0];
      if (first) setName(first);
      setEmail(user.email || "");
      setPhoto(user.profile_picture || null);
    };

    apply(getCachedUser());
    fetchCurrentUser().then(apply).catch(() => undefined);

    const onUpdated = (e: Event) => apply((e as CustomEvent<CurrentUser>).detail);
    window.addEventListener(USER_UPDATED_EVENT, onUpdated);
    return () => window.removeEventListener(USER_UPDATED_EVENT, onUpdated);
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
    setOpen(false);
    router.push("/login");
  }

  return (
    <div className="flex items-center justify-between gap-4 px-4 pt-4 sm:px-6 sm:pt-5 lg:px-8">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open menu"
          className="rounded-lg p-2 text-[#1B2430] hover:bg-[#F4F5F7] lg:hidden"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
        <label className="flex w-full max-w-[440px] items-center gap-2 rounded-full bg-[#F3F4F6] px-4 py-2 text-[13px] text-[#98A2B3]">
          <span aria-hidden>⌕</span>
          <input
            placeholder="Search investments, courses, transactions..."
            className="min-w-0 flex-1 bg-transparent text-[#1B2430] outline-none placeholder:text-[#98A2B3]"
          />
        </label>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <button
          type="button"
          aria-label="Notifications"
          className="relative flex h-9 w-9 items-center justify-center rounded-full text-[#1B2430] hover:bg-[#F4F5F7]"
        >
          <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden>
            <path d="M8 2.2a3.4 3.4 0 0 0-3.4 3.4v1.7c0 .6-.2 1.2-.6 1.7L3.2 10.2h9.6l-.8-1.2c-.4-.5-.6-1.1-.6-1.7V5.6A3.4 3.4 0 0 0 8 2.2Z" stroke="currentColor" strokeWidth="1.2" />
            <path d="M6.6 11.4a1.4 1.4 0 0 0 2.8 0" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#F04438]" />
        </button>

        <div ref={menuRef} className="relative">
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={open}
            aria-label="Account menu"
            onClick={() => setOpen((v) => !v)}
            className="flex items-center gap-1.5 rounded-full p-0.5 hover:bg-[#F4F5F7]"
          >
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo} alt="" className="h-9 w-9 rounded-full object-cover" />
            ) : (
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E4E7EC] text-[13px] font-semibold text-[#1B2838]">
                {name.slice(0, 1)}
              </span>
            )}
            <span
              aria-hidden
              className={`pr-1 text-[11px] text-[#98A2B3] transition-transform ${open ? "rotate-180" : ""}`}
            >
              ▾
            </span>
          </button>

          {open ? (
            <div
              role="menu"
              className="absolute right-0 z-50 mt-2 w-[220px] overflow-hidden rounded-xl border border-[#ECEEF2] bg-white py-1.5 shadow-[0_12px_32px_rgba(27,36,48,0.12)]"
            >
              <div className="border-b border-[#F2F4F7] px-3.5 py-3">
                <p className="truncate text-[13px] font-semibold text-[#1B2430]">{name}</p>
                {email ? <p className="mt-0.5 truncate text-[11px] text-[#8B93A1]">{email}</p> : null}
              </div>

              <Link
                href="/settings"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 px-3.5 py-2.5 text-[13px] text-[#1B2430] hover:bg-[#F8F9FB]"
              >
                Settings
              </Link>
              <Link
                href="/support"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 px-3.5 py-2.5 text-[13px] text-[#1B2430] hover:bg-[#F8F9FB]"
              >
                Help &amp; Support
              </Link>
              <button
                type="button"
                role="menuitem"
                onClick={logout}
                className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-[13px] text-[#DC2626] hover:bg-[#FEF1F1]"
              >
                Sign out
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
