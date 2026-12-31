import type { Metadata } from "next";
import GroupVote from "@/components/group-trip/GroupVote";
import { DEFAULT_OG_IMAGE } from "@/lib/seo";
import { loadGolfers, loadTrip } from "@/lib/group-trip/server";

type Props = { params: Promise<{ slug: string }> };

// This is the preview that shows up in the group chat.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  let title = "You're invited on a golf trip";
  try {
    const t = await loadTrip((await params).slug);
    const captain = (await loadGolfers(t.id)).find((g) => g.isCaptain)?.name;
    title = t.status === "LOCKED" ? `${t.name} is on` : captain ? `${captain} wants you on ${t.name}` : t.name;
  } catch {}
  const description = "Pick your dates, set a private budget and vote. No login, no app.";
  return {
    title: { absolute: title }, description, robots: { index: false, follow: false }, referrer: "same-origin",
    openGraph: { title, description, siteName: "Tour It", type: "website", images: [{ url: DEFAULT_OG_IMAGE, width: 780, height: 370, alt: "Tour It" }] },
    twitter: { card: "summary_large_image", title, description, images: [DEFAULT_OG_IMAGE] },
  };
}

export default async function GroupPage({ params }: Props) {
  return <GroupVote slug={(await params).slug} />;
}
