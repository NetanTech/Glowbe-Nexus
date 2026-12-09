import type { ReactNode } from "react";

const paths = {
  ticket: (
    <>
      <path d="M3.5 4.2h9A1.3 1.3 0 0 1 13.8 5.5v2.1a1.4 1.4 0 0 0 0 2.8v2.1a1.3 1.3 0 0 1-1.3 1.3h-9A1.3 1.3 0 0 1 2.2 12.5V10.4a1.4 1.4 0 0 0 0-2.8V5.5A1.3 1.3 0 0 1 3.5 4.2Z" />
      <path d="M6.2 8h3.6" />
    </>
  ),
  help: (
    <>
      <circle cx="8" cy="8" r="5.5" />
      <path d="M6.4 6.4a1.7 1.7 0 0 1 3.3.8c0 1.1-1.6 1.4-1.6 2.3M8 11.4v.2" />
    </>
  ),
  mail: (
    <>
      <rect x="2" y="3.5" width="12" height="9" rx="1.8" />
      <path d="m2.5 5 5.5 4 5.5-4" />
    </>
  ),
  phone: <path d="M5.2 2.5 3.4 3a1.4 1.4 0 0 0-1 1.6 10.5 10.5 0 0 0 9 9 1.4 1.4 0 0 0 1.6-1l.5-1.8a.8.8 0 0 0-.4-.9l-2.2-1.1a.8.8 0 0 0-1 .2l-.8 1A7.5 7.5 0 0 1 5 6.4l1-.8a.8.8 0 0 0 .2-1L5.1 2.9a.8.8 0 0 0-.9-.4Z" />,
  plus: <path d="M8 3v10M3 8h10" />,
  arrowRight: <path d="M3 8h10M9 4l4 4-4 4" />,
  arrowRightCircle: (
    <>
      <circle cx="8" cy="8" r="5.5" />
      <path d="M6 8h4M8.3 6.2 10 8l-1.7 1.8" />
    </>
  ),
  back: (
    <>
      <circle cx="8" cy="8" r="5.5" />
      <path d="M10 8H6M7.7 6.2 6 8l1.7 1.8" />
    </>
  ),
  chevron: <path d="m4 6 4 4 4-4" />,
  close: <path d="M4 4l8 8M12 4l-8 8" />,
  search: (
    <>
      <circle cx="7" cy="7" r="4.7" />
      <path d="m10.6 10.6 3 3" />
    </>
  ),
  upload: (
    <>
      <circle cx="8" cy="8" r="5.5" />
      <path d="M8 10.5v-5M6 7.3 8 5.3l2 2" />
    </>
  ),
  file: <path d="M9 2.5H4.5a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1V6ZM9 2.5V6h3.5M6 9h4M6 11h2.5" />,
  clip: <path d="m12.8 7.6-4.7 4.7a3 3 0 0 1-4.2-4.2l5-5a2 2 0 0 1 2.8 2.8l-5 5a1 1 0 0 1-1.4-1.4l4.6-4.6" />,
  send: <path d="M14 2 7 9M14 2 9.5 14 7 9 2 6.5Z" />,
  checkCircle: (
    <>
      <circle cx="8" cy="8" r="5.5" />
      <path d="m5.7 8.1 1.6 1.6 3-3.2" />
    </>
  ),
  refresh: <path d="M13 8a5 5 0 1 1-1.5-3.6M13 2.8v2.6h-2.6" />,
  headset: (
    <>
      <path d="M3 9.5V8a5 5 0 0 1 10 0v1.5" />
      <rect x="2.5" y="9" width="2.5" height="3.5" rx="1" />
      <rect x="11" y="9" width="2.5" height="3.5" rx="1" />
      <path d="M13 11.5v1A2.5 2.5 0 0 1 10.5 15H8" />
    </>
  ),
  warning: (
    <>
      <path d="M8 2.5 14 13H2Z" />
      <path d="M8 6.5v3M8 11.2v.1" />
    </>
  ),
  swap: (
    <>
      <path d="M3 5.5h9l-2.2-2.2M13 10.5H4l2.2 2.2" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type SIconName = keyof typeof paths;

export function SIcon({ name, size = 16, className }: { name: SIconName; size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      {paths[name]}
    </svg>
  );
}
