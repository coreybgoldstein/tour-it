import type { Metadata } from "next";
import HomeTour from "@/components/home/HomeTour";

export const metadata: Metadata = { title: "Hole Videos", description: "Real hole-by-hole clips from golfers who've been there.", robots: { index: false, follow: true } };

/** Courses, clips and your rounds. This was the app's home screen before trips moved there. */
export default function VideosPage() {
  return <HomeTour />;
}
