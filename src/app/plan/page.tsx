import type { Metadata } from "next";
import Planner from "@/components/group-trip/Planner";

export const metadata: Metadata = {
  title: "Plan a Golf Trip With Your Group",
  description: "Golf trips, arranged for your group. Tell us who's coming, choose from trips selected for you, and compare offers from golf travel specialists.",
  alternates: { canonical: "/plan" },
  // The landing page is public now that the homepage links here. Trip pages
  // (/plan/[slug], /t/[slug]) stay out of search.
  robots: { index: true, follow: false },
};

export default function PlanPage() {
  return <Planner />;
}
