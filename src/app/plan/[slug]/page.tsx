import type { Metadata } from "next";
import Planner from "@/components/group-trip/Planner";

export const metadata: Metadata = { title: "Your Golf Trip", robots: { index: false, follow: false }, referrer: "same-origin" };

export default async function CaptainPage({ params }: { params: Promise<{ slug: string }> }) {
  return <Planner slug={(await params).slug} />;
}
