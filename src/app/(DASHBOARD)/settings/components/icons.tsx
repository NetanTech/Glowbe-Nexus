import type { ReactNode } from "react";

const paths = {
  user: (
    <>
      <circle cx="8" cy="5.5" r="2.7" />
      <path d="M2.8 13.5c.7-2.3 2.7-3.8 5.2-3.8s4.5 1.5 5.2 3.8" />
    </>
  ),
  lock: (
    <>
      <rect x="3" y="7" width="10" height="6.5" rx="1.6" />
      <path d="M5.3 7V5.3a2.7 2.7 0 0 1 5.4 0V7" />
    </>
  ),
  bank: <path d="M2 6 8 2.5 14 6M3.5 6.5v5M6.5 6.5v5M9.5 6.5v5M12.5 6.5v5M2 13h12" />,
  bell: <path d="M4 11.5V7.2a4 4 0 0 1 8 0v4.3l1 1H3ZM6.6 13.8a1.5 1.5 0 0 0 2.8 0" />,
  key: (
    <>
      <circle cx="9.8" cy="6.2" r="3.2" />
      <path d="M7.5 8.5 3 13M4.5 11.5l1.3 1.3" />
    </>
  ),
  device: (
    <>
      <rect x="4.5" y="2" width="7" height="12" rx="1.6" />
      <path d="M7.3 11.8h1.4" />
    </>
  ),
  sms: (
    <>
      <rect x="2.5" y="3" width="11" height="10" rx="2" />
      <path d="m4.8 6 3.2 2.4L11.2 6" />
    </>
  ),
  monitor: (
    <>
      <rect x="2" y="3" width="12" height="8" rx="1.4" />
      <path d="M6 13.5h4M8 11v2.5" />
    </>
  ),
  logout: <path d="M9.5 3H12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H9.5M6.5 5.2 3.7 8l2.8 2.8M3.7 8H10" />,
  plusCircle: (
    <>
      <circle cx="8" cy="8" r="5.5" />
      <path d="M8 5.5v5M5.5 8h5" />
    </>
  ),
  more: <path d="M4 8h.01M8 8h.01M12 8h.01" />,
  checkCircle: (
    <>
      <circle cx="8" cy="8" r="5.5" />
      <path d="m5.7 8.1 1.6 1.6 3-3.2" />
    </>
  ),
  shield: (
    <>
      <path d="M8 2 3 4v3.8c0 3 2.1 5.2 5 6.2 2.9-1 5-3.2 5-6.2V4Z" />
      <path d="m6 8 1.4 1.4L10 6.8" />
    </>
  ),
  info: (
    <>
      <circle cx="8" cy="8" r="5.5" />
      <path d="M8 7.3V11M8 5.2v.1" />
    </>
  ),
  eye: (
    <>
      <path d="M1.5 8S4 3.8 8 3.8 14.5 8 14.5 8 12 12.2 8 12.2 1.5 8 1.5 8Z" />
      <circle cx="8" cy="8" r="1.7" />
    </>
  ),
  eyeOff: <path d="M2.5 2.5l11 11M6.6 4C7 3.9 7.5 3.8 8 3.8c4 0 6.5 4.2 6.5 4.2a12 12 0 0 1-1.7 2.2M10.3 10.6A5 5 0 0 1 8 12.2C4 12.2 1.5 8 1.5 8a12 12 0 0 1 2.6-3M6.8 6.8a1.7 1.7 0 0 0 2.4 2.4" />,
  close: <path d="M4 4l8 8M12 4l-8 8" />,
  trash: <path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.3 4.5l.6 8.5h6.2l.6-8.5M6.8 7v3.8M9.2 7v3.8" />,
  wallet: (
    <>
      <path d="M12.5 5.5V4a1 1 0 0 0-1-1h-7A1.5 1.5 0 0 0 3 4.5v7A1.5 1.5 0 0 0 4.5 13h8a1 1 0 0 0 1-1V6.5a1 1 0 0 0-1-1H3" />
      <path d="M11 9.3h.01" />
    </>
  ),
  layers: (
    <>
      <rect x="3" y="3" width="10" height="10" rx="2" />
      <path d="M3 6.5h10M3 9.5h10" />
    </>
  ),
  people: (
    <>
      <circle cx="8" cy="4.3" r="1.7" />
      <circle cx="4" cy="9.8" r="1.7" />
      <circle cx="12" cy="9.8" r="1.7" />
      <path d="M6 7.4c.5-.4 1.2-.6 2-.6s1.5.2 2 .6M1.8 14c.3-1 1.1-1.6 2.2-1.6s1.9.6 2.2 1.6M9.8 14c.3-1 1.1-1.6 2.2-1.6s1.9.6 2.2 1.6" />
    </>
  ),
  image: (
    <>
      <rect x="2.5" y="3" width="11" height="10" rx="2" />
      <circle cx="6" cy="6.5" r="1.1" />
      <path d="m3 11.5 3-3 2.2 2.2 1.6-1.6 3.2 3" />
    </>
  ),
  warning: <path d="M8 2.5 14 13H2ZM8 6.5v3M8 11.2v.1" />,
  card: (
    <>
      <rect x="2" y="3.5" width="12" height="9" rx="1.6" />
      <path d="M2 6.5h12M10.5 9.8H12" />
    </>
  ),
  export: <path d="M9 2.5H4.5a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1V6ZM9 2.5V6h3.5M8 11.5v-4M6.3 9.2 8 7.5l1.7 1.7" />,
  chevron: <path d="m4 6 4 4 4-4" />,
  copy: (
    <>
      <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
      <path d="M10.5 5.5V4A1.5 1.5 0 0 0 9 2.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type SetIconName = keyof typeof paths;

export function SetIcon({ name, size = 16, className }: { name: SetIconName; size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={name === "more" ? 2.2 : 1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      {paths[name]}
    </svg>
  );
}
