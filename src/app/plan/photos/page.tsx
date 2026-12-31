import Image from "next/image";
import { DESTINATIONS } from "@/lib/group-trip/destinations";
import { COURSE_PHOTOS } from "@/lib/group-trip/coursePhotos";
import { photoUrl, SLIDES } from "@/lib/group-trip/photos";
export const metadata = { robots: { index: false, follow: false } };
export default function P() {
  const c = (path: string, a: string, b: string) => <div key={a + b} style={{ width: 196 }}><div style={{ position: "relative", height: 120 }}><Image src={photoUrl(path)} alt="" fill sizes="196px" style={{ objectFit: "cover" }} /></div><small style={{ fontSize: 11, color: "#000", display: "block", lineHeight: 1.1 }}><b>{a}</b> {b}</small></div>;
  return <div style={{ background: "#fff", display: "flex", flexWrap: "wrap", gap: 6, padding: 8 }}>
    {SLIDES.map((s) => c(s.path, "HERO", s.name))}
    {DESTINATIONS.flatMap((d) => [...d.courses].sort((x, y) => (x.rank ?? 999) - (y.rank ?? 999)).filter((x) => COURSE_PHOTOS[x.id]).slice(0, 4).map((x) => c(COURSE_PHOTOS[x.id], d.slug.slice(0, 12), x.name)))}
  </div>;
}
