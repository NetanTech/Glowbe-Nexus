import { Suspense } from "react";
import SettingsScreen from "./components/SettingsScreen";

export default function SettingsPage() {
  return (
    <Suspense fallback={<div className="h-[320px] animate-pulse rounded-xl bg-[#F8F9FB]" />}>
      <SettingsScreen />
    </Suspense>
  );
}
