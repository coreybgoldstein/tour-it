import type { Metadata } from "next";
import Planner from "@/components/group-trip/Planner";

export const metadata: Metadata = {
  title: "Plan a Golf Trip With Your Group",
  description: "Tell us who's coming and where they're flying from. Get three golf trips with ballpark prices, then let the group vote. No login needed.",
  alternates: { canonical: "/plan" },
  // Off until launch. Remove when the homepage points here.
  robots: { index: false, follow: false },
};

export default function PlanPage() {
  return <Planner />;
}
