import { AppPageClient } from "./AppPageClient";

export function generateStaticParams() {
  return [{ slug: [] }, { slug: ["@me"] }];
}

export default function AppPage() {
  return <AppPageClient />;
}
