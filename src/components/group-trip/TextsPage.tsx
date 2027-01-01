"use client";

// The public page about our texts. Phone carriers check it before they let us
// send any, so the form here is the same one golfers see on their trip page.
import { useState } from "react";
import Link from "next/link";
import { showToast } from "@/lib/toast";
import { SiteNav } from "@/components/front/SiteNav";
import { ReachForm, newReach, type ReachDraft } from "./Updates";
import { Shell } from "./ui";
import css from "./groupTrip.module.css";

const SAMPLES = [
  "Tour It: Spring Trip: Voting closes tomorrow and we still need yours. It takes a minute. https://www.touritgolf.com/t/spring-trip Reply STOP to end",
  "Tour It: Spring Trip: Tee time moved to 8:40. Meet in the lobby at 7:45. https://www.touritgolf.com/t/spring-trip Reply STOP to end",
];

export default function TextsPage() {
  const [draft, setDraft] = useState<ReachDraft>(() => newReach(true));
  return (
    <Shell nav={<SiteNav />}>
      <h1>Tour It trip texts</h1>
      <p className={css.lead}>Golfers on a group trip can ask Tour It to text them about it. We send voting reminders, changes from the captain and a heads-up before you go.</p>
      <div className={css.q}>
        <h2>How you sign up</h2>
        <p className={css.hint}>The captain shares a private link to the trip. On that page each golfer can type in their own number, tick the box and tap the button. The box starts empty, nobody can sign up someone else, and you don&apos;t need texts to join a trip. This is the form:</p>
        <div className={css.getReach} style={{ marginTop: 16 }}>
          <h2>Get trip updates by text</h2>
          <ReachForm id="sample" reach={null} canText draft={draft} busy={false} note="Tee time changes, news from your captain and a heads-up before you go." onDraft={setDraft} onSave={async () => { showToast("This one's just an example. Sign up from your own trip page."); return false; }} />
        </div>
      </div>
      <div className={css.q}>
        <h2>What they look like</h2>
        {SAMPLES.map((s) => <p key={s} className={css.latest} style={{ marginTop: 12, overflowWrap: "anywhere" }}>{s}</p>)}
      </div>
      <div className={css.q}>
        <h2>The details</h2>
        <p className={css.hint}>How many texts you get depends on the trip. Most people get a few per trip. Message and data rates may apply. Reply STOP to end them or HELP for help, or email <a href="mailto:corey@touritgolf.com">corey@touritgolf.com</a>. We don&apos;t sell or share your number. Read our <Link href="/privacy">privacy policy</Link> and <Link href="/terms">terms</Link>.</p>
      </div>
    </Shell>
  );
}
