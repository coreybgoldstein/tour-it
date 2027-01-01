"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import css from "./front.module.css";

/** The same links at the top of every page on the site. */
export function SiteNav() {
  const [me, setMe] = useState(false);
  useEffect(() => { createClient().auth.getSession().then(({ data }) => setMe(!!data.session)).catch(() => {}); }, []);
  return (
    <nav className={css.nav} aria-label="Tour It">
      <Link href="/plan">Trips</Link>
      <Link href="/scout">Courses</Link>
      <Link href="/tee-up" className={css.navWide}>Games</Link>
      {me ? <Link href="/profile">Profile</Link> : <Link href="/login">Log in</Link>}
    </nav>
  );
}
