import type { Metadata } from "next";
// Courses, clips, past trips and games. This was the front page until trips
// took over, and it's still the first screen in the iPhone app.
//
// Two versions live side by side. HomeTour is the default. Set
// NEXT_PUBLIC_HOME_MODE=classic and redeploy to get the older feed back.
import HomeTour from "@/components/home/HomeTour";
import HomeClassic from "@/components/home/HomeClassic";

export const metadata: Metadata = {
  title: "Scout a Golf Course",
  description: "Real hole-by-hole clips from golfers who've been there. Look up a course before you play it.",
  alternates: { canonical: "/scout" },
};

export default function ScoutPage() {
  return process.env.NEXT_PUBLIC_HOME_MODE === "classic" ? <HomeClassic /> : <HomeTour />;
}
