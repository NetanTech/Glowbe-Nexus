import { SupportProvider } from "./components/SupportContext";

export default function SupportLayout({ children }: { children: React.ReactNode }) {
  return <SupportProvider>{children}</SupportProvider>;
}
