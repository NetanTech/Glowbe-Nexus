"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  HelpIcon,
  HomeIcon,
  InvestmentIcon,
  Logo,
  PurchasesIcon,
  SettingsIcon,
  WalletIcon,
} from "../../public/svgs/svg";
import { clearSession } from "@/src/lib/auth-api";

const menu = [
  { label: "Home", href: "/dashboard", Icon: HomeIcon },
  { label: "Wallet", href: "/wallet", Icon: WalletIcon },
  { label: "Investments", href: "/investments", Icon: InvestmentIcon },
  { label: "My courses", href: "/my-courses", Icon: PurchasesIcon },
  { label: "My Purchases", href: "/purchases", Icon: PurchasesIcon },
] as const;

const management = [
  { label: "Help & Support", href: "/support", Icon: HelpIcon },
  { label: "Settings", href: "/settings", Icon: SettingsIcon },
] as const;

export default function DashboardSidebar({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === href : pathname.startsWith(href);

  function logout() {
    clearSession();
    onClose();
    router.push("/login");
  }

  return (
    <aside
      className={`fixed top-0 left-0 z-50 flex h-full w-[min(228px,85vw)] flex-col bg-brand px-4 pb-6 pt-6 text-white transition-transform duration-300 ease-in-out lg:static lg:w-[228px] lg:shrink-0 lg:translate-x-0 lg:pt-6 ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="mb-7 flex h-11 items-center justify-between px-2">
        <Link href="/" className="brightness-0 invert" onClick={onClose}>
          <Logo className="h-7 w-auto" />
        </Link>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="rounded-lg p-1.5 text-white/80 lg:hidden"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <p className="mb-2 px-3 text-[10px] font-medium tracking-[0.16em] text-white/45">MENU</p>
      <nav className="space-y-2">
        {menu.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={`relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] transition-colors ${
                active ? "bg-white font-medium text-[#1B2838]" : "text-[#9DA9BB] hover:bg-white/10"
              }`}
            >
              {active ? (
                <span
                  aria-hidden
                  className="absolute -left-4 top-1/2 h-7 w-1 -translate-y-1/2 rounded-r-full bg-white"
                />
              ) : null}
              <item.Icon size={20} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <p className="mb-2 mt-7 px-3 text-[10px] font-medium tracking-[0.16em] text-white/45">
        MANAGEMENT
      </p>
      <nav className="space-y-2">
        {management.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={`relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] transition-colors ${
                active ? "bg-white font-medium text-[#1B2838]" : "text-[#9DA9BB] hover:bg-white/10"
              }`}
            >
              {active ? (
                <span
                  aria-hidden
                  className="absolute -left-4 top-1/2 h-7 w-1 -translate-y-1/2 rounded-r-full bg-white"
                />
              ) : null}
              <item.Icon size={20} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={logout}
        className="mt-auto px-3 pt-6 text-left text-[13px] text-white/55 hover:text-white"
      >
        Log out
      </button>
    </aside>
  );
}