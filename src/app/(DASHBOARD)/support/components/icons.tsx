import type { ReactNode } from "react";

const paths = {
  ticket: (
    <>
      <path d="M8.5 2.5a5 5 0 0 1 5 5 5 5 0 0 1-5 5H3.2l1.2-1.8A5 5 0 0 1 8.5 2.5Z" />
      <path d="M6.3 6.6a2 2 0 0 1 3.6 1.2c0 1.2-1.6 1.4-1.6 2.2" />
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
    </>
  ),
  warning: <path d="M8 2.5 14 13H2ZM8 6.5v3M8 11.2v.1" />,
  swap: (
    <>
      <circle cx="8" cy="8" r="5.5" />
      <path d="M6 6.5h4.2L9 5.3M10 9.5H5.8L7 10.7" />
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
