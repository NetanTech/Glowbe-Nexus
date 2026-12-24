import SettingsScreen from "./components/SettingsScreen";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  const params = await searchParams;
  const tab = typeof params.tab === "string" ? params.tab : undefined;
  return <SettingsScreen initialTab={tab} />;
}
