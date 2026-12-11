"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { SearchIcon } from "../../../public/svgs/svg";
import { panel } from "./ui";

type Result = {
  id: string;
  section: "Purchases" | "Transactions" | "Help articles" | "Investments";
  title: string;
  sub: string;
  href: string;
};

const CATALOG: Result[] = [
  {
    id: "p1",
    section: "Purchases",
    title: "Market Mastery",
    sub: "Course 02 · 6-month access · expires 28 Nov 2026",
    href: "/purchases",
  },
  {
    id: "t1",
    section: "Transactions",
    title: "Course - Market Mastery",
    sub: "ORD-71920 · -$149.00 · 28 May 2026",
    href: "/wallet/transactions",
  },
  {
    id: "h1",
    section: "Help articles",
    title: "How to access your Market Mastery materials",
    sub: "Help centre",
    href: "/support",
  },
  {
    id: "h2",
    section: "Help articles",
    title: "Course access periods and renewals",
    sub: "Help centre",
    href: "/support",
  },
  {
    id: "i1",
    section: "Investments",
    title: "Conservative Growth",
    sub: "INV-26033 · matures 02 Mar 2027",
    href: "/investments",
  },
  {
    id: "t2",
    section: "Transactions",
    title: "Wallet topup",
    sub: "DEP-8F3K21Q7 · +$2,500.00 · Today",
    href: "/wallet/transactions",
  },
];

const SECTION_ICON: Record<Result["section"], ReactNode> = {
  Purchases: (
    <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M4 2.5h8v11l-1.5-1-1.5 1-1.5-1-1.5 1-1.5-1-1.5 1v-11Z" stroke="currentColor" strokeWidth="1.25" />
      <path d="M6 5.5h4M6 8h4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  ),
  Transactions: (
    <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden>
      <rect x="3" y="2.5" width="10" height="11" rx="1.4" stroke="currentColor" strokeWidth="1.25" />
      <path d="M5.5 5.5h5M5.5 8h5M5.5 10.5h3" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  ),
  "Help articles": (
    <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M3 3.5h10a1.5 1.5 0 0 1 1.5 1.5v5A1.5 1.5 0 0 1 13 11.5H7l-3.5 2v-2H3A1.5 1.5 0 0 1 1.5 10V5A1.5 1.5 0 0 1 3 3.5Z"
        stroke="currentColor"
        strokeWidth="1.25"
      />
    </svg>
  ),
  Investments: (
    <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M2.5 12.5V3.5M2.5 12.5h11" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
      <path d="m4.5 9 2.5-3 2.5 2 3-4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
};

export default function HeaderSearch() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return CATALOG.filter((r) =>
      [r.title, r.sub, r.section].some((v) => v.toLowerCase().includes(q)),
    );
  }, [query]);

  const grouped = useMemo(() => {
    const map = new Map<Result["section"], Result[]>();
    for (const r of results) {
      const list = map.get(r.section) ?? [];
      list.push(r);
      map.set(r.section, list);
    }
    return [...map.entries()];
  }, [results]);

  const flat = results;

  useEffect(() => {
    setActive(0);
    setOpen(query.trim().length >= 2);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        inputRef.current?.blur();
      }
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function onKeyDown(e: ReactKeyboardEvent<HTMLInputElement>) {
    if (!open || flat.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % flat.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i - 1 + flat.length) % flat.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const hit = flat[active];
      if (hit) {
        setOpen(false);
        setQuery("");
        window.location.assign(hit.href);
      }
    }
  }

  let running = 0;

  return (
    <div ref={rootRef} className="relative min-w-0 w-full max-w-[480px]">
      <label className="flex h-10 w-full min-w-0 items-center gap-2 rounded-full bg-[#F2F4F7] px-3 text-[14px] text-[#98A2B3] sm:h-11 sm:gap-2.5 sm:px-4">
        <SearchIcon size={16} className="shrink-0 text-[#667085]" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.trim().length >= 2 && setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Search..."
          className="min-w-0 flex-1 truncate bg-transparent text-[14px] text-[#101828] outline-none placeholder:text-[#98A2B3]"
          aria-label="Search Investments, courses, transactions"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls="header-search-results"
        />
      </label>

      {open ? (
        <div id="header-search-results" role="listbox" className={`absolute left-0 z-50 mt-2.5 w-[min(100vw-2rem,520px)] max-w-[calc(100vw-2rem)] sm:w-[520px] ${panel}`}>
          <div className="flex items-center justify-between border-b border-[#EAECF0] px-5 py-3 text-[12px] text-[#667085]">
            <span>
              {results.length} result{results.length === 1 ? "" : "s"} for &apos;{query.trim()}&apos;
            </span>
            <span className="text-[#98A2B3]">Esc to close</span>
          </div>

          {results.length === 0 ? (
            <p className="px-5 py-10 text-center text-[14px] text-[#667085]">No matches. Try another keyword.</p>
          ) : (
            <div className="max-h-[400px] overflow-y-auto py-2">
              {grouped.map(([section, items]) => (
                <div key={section} className="pb-1">
                  <p className="px-5 pb-1.5 pt-3 text-[12px] font-medium text-[#667085]">{section}</p>
                  {items.map((item) => {
                    const index = running++;
                    const selected = index === active;
                    return (
                      <Link
                        key={item.id}
                        href={item.href}
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          setOpen(false);
                          setQuery("");
                        }}
                        onMouseEnter={() => setActive(index)}
                        className={`mx-2 flex items-center gap-3.5 rounded-xl px-3 py-3 ${
                          selected ? "bg-[#F2F4F7]" : "hover:bg-[#F9FAFB]"
                        }`}
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#F2F4F7] text-[#475467]">
                          {SECTION_ICON[section]}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[14px] font-semibold text-[#101828]">{item.title}</span>
                          <span className="mt-0.5 block truncate text-[12px] leading-[18px] text-[#667085]">{item.sub}</span>
                        </span>
                        {selected ? (
                          <kbd className="rounded-md border border-[#E7EAF0] bg-white px-2 py-1 text-[11px] font-medium text-[#667085] shadow-sm">
                            Enter
                          </kbd>
                        ) : null}
                      </Link>
                    );
                  })}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
