import type { ReactNode } from "react";

const paths = {
  book: <path d="M8 4.5C6.8 3.6 5 3.2 2.5 3.3v8.4c2.5-.1 4.3.3 5.5 1.2 1.2-.9 3-1.3 5.5-1.2V3.3C11 3.2 9.2 3.6 8 4.5Zm0 0v8.4" />,
  people: (
    <>
      <circle cx="8" cy="4.3" r="1.7" />
      <circle cx="4" cy="9.8" r="1.7" />
      <circle cx="12" cy="9.8" r="1.7" />
      <path d="M6 7.4c.5-.4 1.2-.6 2-.6s1.5.2 2 .6M1.8 14c.3-1 1.1-1.6 2.2-1.6s1.9.6 2.2 1.6M9.8 14c.3-1 1.1-1.6 2.2-1.6s1.9.6 2.2 1.6" />
    </>
  ),
  playlist: (
    <>
      <rect x="2.5" y="3" width="11" height="10.5" rx="2" />
      <path d="M2.5 6h11M5.5 2v2M10.5 2v2M7 8.2v3.1l2.6-1.55Z" />
    </>
  ),
  chat: <path d="M3 4.5A1.5 1.5 0 0 1 4.5 3h7A1.5 1.5 0 0 1 13 4.5v5a1.5 1.5 0 0 1-1.5 1.5H7.2L4.2 13.3V11A1.5 1.5 0 0 1 3 9.5Z" />,
  help: (
    <>
      <path d="M3 4.5A1.5 1.5 0 0 1 4.5 3h7A1.5 1.5 0 0 1 13 4.5v5a1.5 1.5 0 0 1-1.5 1.5H7.2L4.2 13.3V11A1.5 1.5 0 0 1 3 9.5Z" />
      <path d="M8 5.3v2.4M8 9.3v.1" />
    </>
  ),
  link: <path d="M6.8 9.2 9.2 6.8M7.3 4.6l1-1a2.6 2.6 0 0 1 3.7 3.7l-1 1M8.7 11.4l-1 1a2.6 2.6 0 0 1-3.7-3.7l1-1" />,
  copy: (
    <>
      <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
      <path d="M10.5 5.5V4A1.5 1.5 0 0 0 9 2.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5" />
    </>
  ),
  external: <path d="M9 2.5h4.5V7M13.5 2.5 7.5 8.5M12 10v2.5a1 1 0 0 1-1 1H3.5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1H6" />,
  send: <path d="M14 2 7 9M14 2 9.5 14 7 9 2 6.5Z" />,
  receipt: <path d="M4 2.5h8v11l-2-1.2-2 1.2-2-1.2-2 1.2ZM6 6h4M6 8.5h4" />,
  download: <path d="M9 2.5H4.5a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1V6ZM9 2.5V6h3.5M8 7.5v4M6.3 9.8 8 11.5l1.7-1.7" />,
  clock: (
    <>
      <circle cx="8" cy="8" r="5.5" />
      <path d="M8 5v3l2 1.3" />
    </>
  ),
  checkCircle: (
    <>
      <circle cx="8" cy="8" r="5.5" />
      <path d="m5.7 8.1 1.6 1.6 3-3.2" />
    </>
  ),
  info: (
    <>
      <circle cx="8" cy="8" r="5.5" />
      <path d="M8 7.3V11M8 5.2v.1" />
    </>
  ),
  card: (
    <>
      <rect x="2" y="3.5" width="12" height="9" rx="1.6" />
      <path d="M2 6.5h12M10.5 9.8H12" />
    </>
  ),
  close: <path d="M4 4l8 8M12 4l-8 8" />,
  search: (
    <>
      <circle cx="7" cy="7" r="4.7" />
      <path d="m10.6 10.6 3 3" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type PIconName = keyof typeof paths;

export function PIcon({
  name,
  size = 16,
  className,
}: {
  name: PIconName;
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
