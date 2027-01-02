import type { Metadata } from "next";
import css from "@/components/group-trip/groupTrip.module.css";
import { Back } from "@/components/group-trip/TopBar";
import { Shell } from "@/components/group-trip/ui";
import { DESTINATIONS } from "@/lib/group-trip/allDestinations";
import { PLACE_PHOTOS } from "@/lib/group-trip/placePhotos";

export const metadata: Metadata = { title: "Photo Credits", robots: { index: false, follow: false } };

export default function Photos() {
  return (
    <Shell back={<Back />}>
      <h1>Photo credits</h1>
      <p className={css.lead}>These photographers share their work for anyone to use. We trimmed the edges and made the files smaller. Map outlines come from Natural Earth and flags from flag-icons. Some course websites were found through <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>.</p>
      <ul className={css.credits}>
        {Object.entries(PLACE_PHOTOS).map(([slug, p]) => (
          <li key={slug} id={slug}><b>{DESTINATIONS.find((d) => d.slug === slug)?.name ?? slug}</b><span><a href={p.page} target="_blank" rel="noreferrer">{p.shows}</a> by {p.by}, <a href={p.licenseUrl} target="_blank" rel="noreferrer">{p.license}</a></span></li>
        ))}
      </ul>
    </Shell>
  );
}
