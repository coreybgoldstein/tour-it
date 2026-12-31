import type { Metadata } from "next";
import Planner from "@/components/group-trip/Planner";

export const metadata: Metadata = {
  title: "Plan a Golf Trip With Your Group",
  description: "Tell us who's coming and where they're flying from. Get three golf trips with ballpark prices, then let the group vote. No login needed.",
  alternates: { canonical: "/plan" },
  // The landing page is public now that the homepage links here. Trip pages
  // (/plan/[slug], /t/[slug]) stay out of search.
  robots: { index: true, follow: false },
};

export default function PlanPage() {
  return <Planner />;
}
