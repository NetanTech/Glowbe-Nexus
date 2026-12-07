import type { ReactNode } from "react";

const paths = {
  close: <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />,
  card: (<><rect x="2" y="3.5" width="12" height="9" rx="1.6" /><path d="M2 6.5h12" /></>),
  bank: <path d="M2 6 8 2.5 14 6M3.5 6.5v5M6.5 6.5v5M9.5 6.5v5M12.5 6.5v5M2 13h12" />,
  swap: <path d="M3 5.5h9l-2-2M13 10.5H4l2 2" />,
  shield: (<><path d="M8 2 3 4v3.6c0 3 2.2 5 5 6.4 2.8-1.4 5-3.4 5-6.4V4L8 2Z" /><path d="m6 8 1.5 1.5L10.2 6.7" /></>),
  lock: (<><rect x="3.5" y="7" width="9" height="6.5" rx="1.4" /><path d="M5.5 7V5.2a2.5 2.5 0 0 1 5 0V7" /></>),
  copy: (<><rect x="5.5" y="5.5" width="8" height="8" rx="1.6" /><path d="M10.5 5.5V4A1.5 1.5 0 0 0 9 2.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5" /></>),
  check: <path d="m3.5 8.5 3 3 6-7" />,
  hourglass: <path d="M4.5 2.5h7M4.5 13.5h7M5 2.5c0 3 3 3.5 3 5.5s-3 2.5-3 5.5M11 2.5c0 3-3 3.5-3 5.5s3 2.5 3 5.5" />,
  info: (<><circle cx="8" cy="8" r="5.5" /><path d="M8 7.3V11M8 5.2v.1" /></>),
  clock: (<><circle cx="8" cy="8" r="5.5" /><path d="M8 5v3.2l2 1.2" /></>),
  id: (<><rect x="2.5" y="3" width="11" height="10" rx="1.6" /><path d="M5 7h3M5 9.5h6" /></>),
  face: <path d="M2.5 5.5V4A1.5 1.5 0 0 1 4 2.5h1.5M10.5 2.5H12A1.5 1.5 0 0 1 13.5 4v1.5M13.5 10.5V12a1.5 1.5 0 0 1-1.5 1.5h-1.5M5.5 13.5H4A1.5 1.5 0 0 1 2.5 12v-1.5M6 7v.5M10 7v.5M6 10c.5.7 1.2 1 2 1s1.5-.3 2-1" />,
  checkCircle: (<><circle cx="8" cy="8" r="5.5" /><path d="m5.8 8.2 1.6 1.6 3-3.4" /></>),
  plusCircle: (<><circle cx="8" cy="8" r="5.5" /><path d="M8 5.5v5M5.5 8h5" /></>),
  plus: <path d="M8 3v10M3 8h10" />,
  download: <path d="M8 2.5v7M5 6.8l3 3 3-3M3 12.5h10" />,
  wallet: (<><rect x="2" y="4" width="12" height="9" rx="1.6" /><path d="M2 6.5h12M10.5 9.2h2" /></>),
  arrowDown: <path d="M8 3v9M4.5 8.5 8 12l3.5-3.5" />,
  share: (<><circle cx="4" cy="8" r="1.5" /><circle cx="12" cy="4" r="1.5" /><circle cx="12" cy="12" r="1.5" /><path d="m5.3 7.2 5.4-2.4M5.3 8.8l5.4 2.4" /></>),
  chevron: <path d="m4 6 4 4 4-4" />,
  refresh: <path d="M13 8a5 5 0 1 1-1.4-3.4M13 2.5V5.5H10" />,
  chat: (<><path d="M3 3.5h10a1.5 1.5 0 0 1 1.5 1.5v5A1.5 1.5 0 0 1 13 11.5H7l-3.5 2v-2H3A1.5 1.5 0 0 1 1.5 10V5A1.5 1.5 0 0 1 3 3.5Z" /><path d="M5 7h6M5 9h4" /></>),
  warn: (<><path d="M8 2.2 14.2 13H1.8L8 2.2Z" /><path d="M8 6.5v3.2M8 11.2v.2" /></>),
  xCircle: (<><circle cx="8" cy="8" r="5.5" /><path d="m5.8 5.8 4.4 4.4M10.2 5.8l-4.4 4.4" /></>),
  receipt: (<><path d="M4 2.5h8v11l-1.2-.8-1.2.8-1.2-.8-1.2.8-1.2-.8-1.2.8v-11Z" /><path d="M6 5.5h4M6 8h4M6 10.5h2.5" /></>),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof paths;

export function Icon({
  name,
  size = 16,
  className,
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      {paths[name]}
    </svg>
  );
}