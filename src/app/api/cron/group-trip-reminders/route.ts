import { NextResponse, type NextRequest } from "next/server";
import { db, ok } from "@/lib/group-trip/server";
import { shiftDay, todayIn } from "@/lib/group-trip/deadline";
import { day } from "@/lib/group-trip/format";
import { send } from "@/lib/group-trip/mail";
import { SITE } from "@/lib/group-trip/quotes";

// Daily, 9 AM Eastern. Emails captains who saved an email:
//   - the day before their vote deadline, with who's still out and a
//     message to paste in the group chat
//   - the day after it closes, with the winner, so they lock it in.
// Each trip matches once per deadline, so nobody gets the same email twice
// unless the captain moves the deadline. Off the live site, mail.ts sends
// everything to Corey instead.

export const dynamic = "force-dynamic";
export const maxDuration = 60;

type Trip = { id: string; slug: string; name: string; voteDeadline: string; contactEmail: string };
const names = (n: string[]) => (n.length < 3 ? n.join(" and ") : `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`);

export async function GET(req: NextRequest) {
  if (!process.env.CRON_SECRET || req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const today = todayIn("America/New_York");
  const tomorrow = shiftDay(today, 1), yesterday = shiftDay(today, -1);
  const trips = ok(await db().from("GroupTrip").select("id,slug,name,voteDeadline,contactEmail")
    .eq("status", "VOTING").in("voteDeadline", [tomorrow, yesterday]).not("contactEmail", "is", null)) as Trip[];

  let sent = 0;
  for (const t of trips) {
    try {
      const [g, o, v] = await Promise.all([
        db().from("GroupTripGolfer").select("id,name,isCaptain").eq("tripId", t.id).order("sortOrder"),
        db().from("GroupTripOption").select("id,destName").eq("tripId", t.id).order("sortOrder"),
        db().from("GroupTripVote").select("golferId,optionId,rank").eq("tripId", t.id),
      ]);
      const golfers = ok(g) as { id: string; name: string; isCaptain: boolean }[];
      const options = ok(o) as { id: string; destName: string }[];
      const votes = ok(v) as { golferId: string; optionId: string; rank: number }[];
      if (!options.length) continue;
      const voted = new Set(votes.map((x) => x.golferId));
      const out = golfers.filter((x) => !voted.has(x.id)).map((x) => x.name);
      const points = options.map((x) => ({ name: x.destName, pts: votes.filter((y) => y.optionId === x.id).reduce((s, y) => s + Math.max(0, 4 - y.rank), 0) }))
        .sort((a, b) => b.pts - a.pts);
      const tie = points.length > 1 && points[0].pts === points[1].pts;
      const group = `${SITE()}/t/${t.slug}`, page = `${SITE()}/plan/${t.slug}`;
      const by = day(t.voteDeadline, { weekday: "long", month: "long", day: "numeric" });

      if (t.voteDeadline === tomorrow) {
        const others = golfers.filter((x) => !x.isCaptain && !voted.has(x.id)).map((x) => x.name);
        const chat = others.length ? `Still need votes from ${names(others)} for ${t.name}. Voting closes ${by}. Takes a minute, no login: ${group}` : "";
        await send({
          to: t.contactEmail, subject: `${t.name}: voting closes ${by}`,
          text: [
            `Voting on ${t.name} closes ${by}. ${voted.size} of ${golfers.length} have voted so far.`,
            out.length ? `Still waiting on ${names(out)}.` : "Everyone's in.",
            points[0]?.pts ? `${tie ? "It's tied at the top right now." : `${points[0].name} is in front.`}` : "",
            chat ? `Here's a message you can paste in the group chat:\n\n${chat}` : "",
            `Open your trip on the phone or computer you planned it on:\n${page}`,
            "Corey\nTour It",
          ].filter(Boolean).join("\n\n"),
        });
      } else {
        await send({
          to: t.contactEmail, subject: `${t.name}: voting closed`,
          text: [
            `Voting on ${t.name} closed ${by}. ${voted.size} of ${golfers.length} voted.`,
            !points[0]?.pts ? "Nobody voted, so it's your call." : tie ? `It's a tie between ${points[0].name} and ${points[1].name}, so it's your call.` : `${points[0].name} won with ${points[0].pts} points.`,
            `Lock it in from your trip page and everyone sees the pick, plus where to book:\n${page}`,
            "If someone still needs to vote, you can give the group 2 more days from the same page.",
            "Corey\nTour It",
          ].join("\n\n"),
        });
      }
      sent++;
    } catch (e) {
      console.error("[group-trip-reminders]", t.slug, e instanceof Error ? e.message : e);
    }
  }
  return NextResponse.json({ ok: true, today, matched: trips.length, sent });
}
