import { NextResponse, type NextRequest } from "next/server";
import { db, ok } from "@/lib/group-trip/server";
import { shiftDay, todayIn } from "@/lib/group-trip/deadline";
import { clock } from "@/lib/group-trip/booked";
import { day } from "@/lib/group-trip/format";
import { SITE } from "@/lib/group-trip/quotes";
import { tellOwner } from "@/lib/group-trip/mail";
import { retryInbox } from "@/lib/group-trip/inbox";
import { autoTell, tellCaptain } from "@/lib/group-trip/updates";

// Daily at 17:00 UTC: around noon Eastern and 9 AM Pacific, so no phone buzzes
// before breakfast.
//   - The day before a vote closes: golfers who haven't voted, and the captain,
//     with a message to paste in the group chat.
//   - The day after it closes: the captain, with the winner, to lock it in.
//   - The day before survey answers are due, and the day after: the captain, with a count.
//   - A week before the trip, and the day before: everyone.
// Only people who signed up hear from us. Off the live site everything goes
// to Corey instead.

export const dynamic = "force-dynamic";
export const maxDuration = 60;

type Trip = { id: string; slug: string; name: string; voteDeadline: string; contactEmail: string | null };
const names = (n: string[]) => (n.length < 3 ? n.join(" and ") : `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`);

export async function GET(req: NextRequest) {
  if (!process.env.CRON_SECRET || req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const today = todayIn("America/New_York");
  const tomorrow = shiftDay(today, 1), yesterday = shiftDay(today, -1);
  const trips = ok(await db().from("GroupTrip").select("id,slug,name,voteDeadline,contactEmail")
    .eq("status", "VOTING").in("voteDeadline", [tomorrow, yesterday])) as Trip[];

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
        const chat = others.length ? `${t.name}: we're waiting on ${names(others)}. Please rank your favorites by ${by}.\n${group}` : "";
        await autoTell(t, { key: `vote:${t.id}:${t.voteDeadline}`, subject: "Voting closes tomorrow", text: "Voting closes tomorrow, and we'd like to have yours. Please rank your favorites when you have a moment.", who: (g) => !g.isCaptain && !voted.has(g.id) });
        if (await tellCaptain(t, {
          short: `Voting on ${t.name} closes tomorrow. ${out.length ? `Still waiting on ${names(out)}.` : "Everyone's in."} See the votes:`,
          subject: `${t.name}: voting closes ${by}`,
          text: [
            `Voting on ${t.name} closes ${by}. ${voted.size} of ${golfers.length} have voted so far.`,
            out.length ? `Still waiting on ${names(out)}.` : "Everyone's in.",
            points[0]?.pts ? `${tie ? "It's tied at the top right now." : `${points[0].name} is in front.`}` : "",
            chat ? `Here's a message you can share with your group:\n\n${chat}` : "",
            `Open your trip:\n${page}`,
            "Corey\nTour It",
          ].filter(Boolean).join("\n\n"),
        })) sent++;
      } else {
        if (await tellCaptain(t, {
          short: `Voting on ${t.name} closed. ${!points[0]?.pts || tie ? "It's your call." : `${points[0].name} won.`} Lock it in here:`,
          subject: `${t.name}: voting closed`,
          text: [
            `Voting on ${t.name} closed ${by}. ${voted.size} of ${golfers.length} voted.`,
            !points[0]?.pts ? "Nobody voted, so it's your call." : tie ? `It's a tie between ${points[0].name} and ${points[1].name}, so it's your call.` : `${points[0].name} won with ${points[0].pts} points.`,
            `Confirm it on your trip page and we'll share the plan with your group:\n${page}`,
            "If someone still needs to vote, you can extend voting by two days from the same page.",
            "Corey\nTour It",
          ].join("\n\n"),
        })) sent++;
      }
    } catch (e) {
      console.error("[group-trip-reminders]", t.slug, e instanceof Error ? e.message : e);
    }
  }

  // Surveys: how many are in, and a message to share.
  const asking = ok(await db().from("GroupTrip").select("id,slug,name,contactEmail,crewSize,surveyBy").eq("status", "SETUP").not("crewSize", "is", null).in("surveyBy", [tomorrow, yesterday])) as (Omit<Trip, "voteDeadline"> & { crewSize: number; surveyBy: string })[];
  for (const t of asking) {
    try {
      const n = (ok(await db().from("GroupTripGolfer").select("id").eq("tripId", t.id).not("answeredAt", "is", null)) as unknown[]).length;
      if (n >= t.crewSize) continue; // they heard when the last one came in
      const due = t.surveyBy === tomorrow, by = day(t.surveyBy, { weekday: "long", month: "long", day: "numeric" }), page = `${SITE()}/plan/${t.slug}`;
      if (await tellCaptain(t, {
        short: `${n} of ${t.crewSize} have replied for ${t.name}. ${due ? "Replies are due tomorrow." : "You can see your trips now."}`,
        subject: due ? `${t.name}: replies are due tomorrow` : `${t.name}: ready when you are`,
        text: due
          ? `${n} of ${t.crewSize} golfers have replied for ${t.name}, and the rest are due ${by}.\n\nHere's a message you can share with your group:\n\n${t.name}: if you haven't replied yet, please share your dates, budget and preferences by ${by}.\n${SITE()}/t/${t.slug}\n\nOpen your trip:\n${page}\n\nCorey\nTour It`
          : `Replies for ${t.name} were due ${by}, and ${n} of ${t.crewSize} golfers have answered. ${n ? "You can review your recommended trips now, or give everyone a little longer." : "You may want to share the link again."}\n\n${page}\n\nCorey\nTour It`,
      })) sent++;
    } catch (e) { console.error("[group-trip-reminders] survey", t.slug, e instanceof Error ? e.message : e); }
  }

  // Trips coming up. `key` keeps each one to a single message.
  const week = shiftDay(today, 7);
  const soon = ok(await db().from("GroupTrip").select("id,slug,name,pickedOptionId").eq("status", "LOCKED").not("pickedOptionId", "is", null)
    .in("pickedOptionId", (ok(await db().from("GroupTripOption").select("id").in("startDate", [tomorrow, week])) as { id: string }[]).map((x) => x.id))) as { id: string; slug: string; name: string; pickedOptionId: string }[];
  for (const t of soon) {
    const o = ok(await db().from("GroupTripOption").select("destName,startDate").eq("id", t.pickedOptionId).single()) as { destName: string; startDate: string };
    const last = o.startDate === tomorrow;
    const [tees, legs] = await Promise.all([
      db().from("GroupTripBooked").select("title,day,times").eq("tripId", t.id).eq("optionId", t.pickedOptionId).eq("kind", "tee").order("day").limit(1),
      db().from("GroupTripTravel").select("golferId").eq("tripId", t.id).eq("optionId", t.pickedOptionId).eq("way", "in"),
    ]);
    const first = (ok(tees) as { title: string; day: string; times: string[] }[])[0], added = new Set((ok(legs) as { golferId: string }[]).map((x) => x.golferId));
    const tee = first?.times?.length ? ` First tee time is ${clock([...first.times].sort()[0])} ${first.day === o.startDate ? "" : `${day(first.day, { weekday: "long" })} `}at ${first.title}.` : "";
    const key = `${last ? "day" : "week"}:${t.id}:${o.startDate}`, subject = last ? `${o.destName} tomorrow` : `One week to ${o.destName}`;
    if (last) { sent += await autoTell(t, { key, subject, text: `Your trip to ${o.destName} begins tomorrow.${tee} Your full itinerary is on your trip page. Safe travels.` }); continue; }
    const week1 = `Your trip to ${o.destName} begins next ${day(o.startDate, { weekday: "long" })}.${tee}`;
    sent += await autoTell(t, { key, subject, text: `${week1} Please review the itinerary before you pack.`, who: (g) => added.has(g.id) });
    sent += await autoTell(t, { key: `${key}:how`, subject, text: `${week1} Please add your arrival time so rides can be arranged.`, who: (g) => !added.has(g.id) });
  }
  // Home yesterday: settle up, say how it went, and Corey chases the referral fee.
  const back = ok(await db().from("GroupTripOption").select("id,tripId,destName").eq("endDate", yesterday)) as { id: string; tripId: string; destName: string }[];
  for (const o of back) {
    const t = ok(await db().from("GroupTrip").select("id,slug,name,contactEmail").eq("id", o.tripId).eq("status", "LOCKED").eq("pickedOptionId", o.id).maybeSingle()) as Omit<Trip, "voteDeadline"> | null;
    if (!t) continue;
    try {
      const key = `home:${t.id}:${o.id}`;
      // The key stops a second run on the same day from asking everyone twice.
      if (ok(await db().from("GroupTripUpdate").select("id").eq("key", key).limit(1))?.length) continue;
      sent += await autoTell(t, { key, subject: "How was it?", text: `We hope you enjoyed ${o.destName}. Add any final scores and settle up on your trip page.`, who: (g) => !g.isCaptain });
      const page = `${SITE()}/plan/${t.slug}`;
      if (await tellCaptain(t, {
        short: `Welcome home. Settle up and finish ${t.name} here:`, subject: `How was ${o.destName}?`,
        text: `Welcome home. We hope the trip was everything you wanted. Two small things to finish:\n\n1. Add any final scores and settle up with your group.\n2. Reply and tell me how we did. I read every note.\n\n${page}\n\nWhen you're ready for the next one, you can start next year's trip with the same group from that page.\n\nCorey\nTour It`,
      })) sent++;
      const q = ok(await db().from("GroupTripQuote").select("brief,offer,partner:TripPartner(name)").eq("tripId", t.id).eq("optionId", o.id).eq("status", "CHOSEN").maybeSingle()) as unknown as { brief: { golfers: number }; offer: { price: number; fee?: number | null } | null; partner: { name: string } } | null;
      if (q?.offer) {
        const total = q.offer.price * q.brief.golfers;
        await tellOwner(`Collect from ${q.partner.name}: ${o.destName}`, `${t.name} got home yesterday. ${q.partner.name} quoted $${q.offer.price.toLocaleString("en-US")} a golfer for ${q.brief.golfers}, so about $${total.toLocaleString("en-US")}.\n\n${q.offer.fee ? `They said their referral fee is ${q.offer.fee}%, so that's about $${Math.round((total * q.offer.fee) / 100).toLocaleString("en-US")}. Time to send the invoice.` : "No referral fee was agreed on this one. Ask them what they pay."}\n\n${SITE()}/admin/quotes`);
      }
    } catch (e) { console.error("[group-trip-reminders] home", t.slug, e instanceof Error ? e.message : e); }
  }
  // Forwarded emails we couldn't read at the time.
  await retryInbox().catch((e) => console.error("[group-trip-reminders] retry", e instanceof Error ? e.message : e));

  // The group hears once a day about what companies and forwarded emails added. The captain tells them about their own.
  const fresh = ok(await db().from("GroupTripBooked").select("tripId,optionId,kind,trip:GroupTrip(id,slug,name,status,pickedOptionId)").neq("addedBy", "captain").gte("createdAt", new Date(Date.now() - 864e5).toISOString())) as unknown as { tripId: string; optionId: string; kind: string; trip: { id: string; slug: string; name: string; status: string; pickedOptionId: string | null } }[];
  for (const id of new Set(fresh.filter((x) => x.trip.status === "LOCKED" && x.trip.pickedOptionId === x.optionId).map((x) => x.tripId))) {
    const mine = fresh.filter((x) => x.tripId === id), has = (k: string) => mine.some((x) => x.kind === k);
    const what = names([has("tee") && "tee times", has("stay") && "where you're staying", has("ride") && "rides"].filter((x): x is string => !!x));
    sent += await autoTell(mine[0].trip, { key: `new:${id}:${today}`, subject: "Your itinerary has been updated", text: `New on your itinerary: ${what}.`, who: (g) => !g.isCaptain });
  }
  return NextResponse.json({ ok: true, today, matched: trips.length + soon.length, sent });
}
