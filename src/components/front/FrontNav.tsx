"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { inApp } from "@/lib/homePath";
import { STAGE } from "@/components/group-trip/TopBar";
import { api } from "@/components/group-trip/ui";
import type { MyTrip } from "@/lib/group-trip/types";
import css from "./front.module.css";

/** Links to the rest of Tour It, and a login that turns into your profile. */
export function FrontNav() {
  const router = useRouter();
  const [me, setMe] = useState(false);
  useEffect(() => {
    // Coming here from another screen in the app. A fresh open is handled in page.tsx.
    if (inApp()) { router.replace(`/scout${window.location.search}`); return; }
    createClient().auth.getSession().then(({ data }) => setMe(!!data.session)).catch(() => {});
  }, [router]);
  return (
    <nav className={css.nav} aria-label="Tour It">
      <Link href="/tour">Courses</Link>
      <Link href="/tee-up">Games</Link>
      {me ? <Link href="/profile">Profile</Link> : <Link href="/login">Log in</Link>}
    </nav>
  );
}

/** Trips this phone or computer has open. They live on the device, since there's no login. */
export function YourTrips() {
  const [trips, setTrips] = useState<MyTrip[]>([]);
  useEffect(() => {
    let saved: { slug: string; name: string }[] = [];
    try { saved = JSON.parse(localStorage.getItem("tourit-plan-trips") ?? "[]"); } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect -- only the browser knows these
    if (Array.isArray(saved)) setTrips(saved.filter((t) => /^[a-z0-9-]{4,60}$/.test(t?.slug)).slice(0, 4));
    // Signed in: every trip on the account, and where each one stands.
    api<{ trips: MyTrip[] }>("/api/group-trips").then((r) => setTrips((here) => [...r.trips, ...here.filter((x) => !r.trips.some((y) => y.slug === x.slug))].slice(0, 4))).catch(() => {});
  }, []);
  if (!trips.length) return null;
  return (
    <section className={css.yours}>
      <h2>Your trips</h2>
      <div>{trips.map((t) => <Link key={t.slug} href={`/plan/${t.slug}`}><span><b>{t.name}</b>{t.stage && <small>{STAGE[t.stage]}</small>}</span><ArrowRight size={22} strokeWidth={2.4} aria-hidden="true" /></Link>)}</div>
    </section>
  );
}
