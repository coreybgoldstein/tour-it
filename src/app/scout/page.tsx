import type { Metadata } from "next";
// The first screen in the iPhone app. Trips first, like the website.
//
// The older homes are still here. HomeTour (courses, clips, your rounds) moved
// to /scout/videos. Set NEXT_PUBLIC_HOME_MODE to "tour" or "classic" and
// redeploy to put one of them back on this screen.
import AppHome from "@/components/home/AppHome";
import HomeTour from "@/components/home/HomeTour";
import HomeClassic from "@/components/home/HomeClassic";

export const metadata: Metadata = {
  title: "Scout a Golf Course",
  description: "Real hole-by-hole clips from golfers who've been there. Look up a course before you play it.",
  alternates: { canonical: "/scout" },
};

export default function ScoutPage() {
  return process.env.NEXT_PUBLIC_HOME_MODE === "classic" ? <HomeClassic /> : process.env.NEXT_PUBLIC_HOME_MODE === "tour" ? <HomeTour /> : <AppHome />;
}
