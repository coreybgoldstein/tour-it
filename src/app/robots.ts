import { MetadataRoute } from "next";
import { CANONICAL_HOST } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        // Courses and the search surface are the discovery layer we
        // want indexed; the home feed (root) is also fine since the
        // hero / Popular / Near Me rails give crawlers useful entry
        // points into the course graph.
        allow: ["/", "/scout", "/courses/", "/search", "/plan$", "/leaderboards", "/about", "/privacy", "/terms"],
        disallow: [
          "/profile",
          "/upload",
          "/trips",
          // Private group trip pages. Keep the trailing slashes: "/t"
          // alone would also block /terms, /tour and /trip-ideas.
          "/plan/",
          "/t/",
          "/q/",
          "/lists",
          "/notifications",
          "/onboarding",
          "/login",
          "/signup",
          "/forgot-password",
          "/reset-password",
          "/admin",
          "/api/",
          "/settings",
        ],
      },
    ],
    sitemap: `${CANONICAL_HOST}/sitemap.xml`,
    host: CANONICAL_HOST,
  };
}
