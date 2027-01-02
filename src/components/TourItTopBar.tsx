"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { homePath } from "@/lib/homePath";
// useUnreadNotifications import removed — the hamburger red dot
// no longer signals general unread notifications (Profile is the
// home for those). Dot now signals pending admin work only.

// Routes where the bar is hidden — clip-heavy / feed pages, auth, and pages
// that already render their own header (map, notifications, course detail).
const HIDDEN_EXACT = new Set<string>([
  "/upload",
  "/map",
  "/notifications",
  "/login",
  "/signup",
  // Long-form info pages — they each render their own sticky "< Page name"
  // header with a back button, so the global TopBar was creating an awkward
  // double-bar stack at the top.
  "/about",
  "/privacy",
  "/terms",
  "/feedback",
  "/play",
  // Trip Ideas index renders its own "< Back" header — global bar here
  // created a doubled top stack with a large empty band between them.
  "/trip-ideas",
  // Group trip planner renders its own header.
  "/plan",
  "/texts",
  // So does the front page.
  "/",
]);
const HIDDEN_PREFIXES = ["/trip-ideas/", "/courses/", "/onboarding", "/admin", "/feed/", "/plan/", "/t/", "/q/"];

// The scouting home ("/scout") is conditional. HomeClassic renders its own inline
// TopBar (legacy feed home), so we MUST hide this one there to avoid
// a doubled stack. HomeTour expects the global TopBar so we render.
const HIDE_ON_HOME = process.env.NEXT_PUBLIC_HOME_MODE === "classic";
/** Home matches the trip pages: white bar, dark ink. */
const LIGHT_HOME = !process.env.NEXT_PUBLIC_HOME_MODE;

export default function TourItTopBar() {
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  // Pending-admin-work count — drives the red dot on the hamburger
  // button AND the dot beside the "Admin" drawer entry. Counts
  // PENDING claims + PENDING moderation reports + PENDING course
  // requests. Refetched on every menu mount (the hidden flip on
  // route change is enough).
  const [adminPending, setAdminPending] = useState(0);

  // Exception paths — these match a HIDDEN_PREFIX but should
  // still render the global TopBar. Currently:
  //   /courses/{id}/manage — operator dashboard; the user wanted
  //                          the global bar back for orientation.
  const SHOWN_OVERRIDES = pathname && /^\/courses\/[^/]+\/manage\/?$/.test(pathname);

  const hidden =
    !pathname ||
    (pathname === "/scout" ? HIDE_ON_HOME : false) ||
    HIDDEN_EXACT.has(pathname) ||
    (HIDDEN_PREFIXES.some((p) => pathname.startsWith(p)) && !SHOWN_OVERRIDES);

  // Used to show/hide the Log Out button in the drawer
  useEffect(() => {
    if (hidden) return;
    createClient().auth.getUser().then(async ({ data: { user } }) => {
      setSignedIn(!!user);
      if (!user) { setIsAdmin(false); setAdminPending(0); return; }
      const sb = createClient();
      const { data: profile } = await sb.from("User").select("isAdmin").eq("id", user.id).maybeSingle();
      const admin = !!profile?.isAdmin;
      setIsAdmin(admin);
      // Pending-admin counts fire only for admins (regular users
      // never see the dot or the Admin entry, so the query is
      // wasted work otherwise).
      if (admin) {
        const [{ count: claims }, { count: reports }, { count: requests }] = await Promise.all([
          sb.from("CourseClaim").select("id", { count: "exact", head: true }).eq("status", "PENDING"),
          sb.from("ModerationReport").select("id", { count: "exact", head: true }).eq("status", "PENDING"),
          sb.from("CourseRequest").select("id", { count: "exact", head: true }).eq("status", "PENDING"),
        ]);
        setAdminPending((claims ?? 0) + (reports ?? 0) + (requests ?? 0));
      } else {
        setAdminPending(0);
      }
    });
  }, [hidden]);

  if (hidden) return null;
  const light = LIGHT_HOME && pathname === "/scout", ink = light ? "#0d2b1a" : "rgba(255,255,255,0.85)";

  return (
    <>
      {/* Top bar — fixed so it stays truly anchored on every screen. `sticky`
          failed to pin on pages where `body { overflow-x: hidden }` (globals.css)
          turns body into the scroll container, letting the bar scroll away.
          Fixed sidesteps that entirely; the spacer below reserves its height so
          page content isn't hidden underneath. */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          background: light ? "#fff" : "linear-gradient(180deg, #1c4425 0%, #102916 100%)",
          borderBottom: light ? "1px solid #cfdccf" : "1px solid rgba(77,168,98,0.35)",
          zIndex: 90,
        }}
      >
        {/* Dot pattern overlay */}
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: "radial-gradient(rgba(77,168,98,0.07) 1px, transparent 1px)",
            backgroundSize: "16px 16px",
            pointerEvents: "none",
          }}
        />
        {/* 3-col row: hamburger | logo | bell */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "44px 1fr 44px",
            alignItems: "center",
            paddingTop: "max(10px, env(safe-area-inset-top))",
            paddingBottom: 10,
            paddingLeft: 16,
            paddingRight: 16,
            position: "relative",
            zIndex: 1,
          }}
        >
          <button
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            style={{
              position: "relative",
              width: 36,
              height: 36,
              borderRadius: "50%",
              background: light ? "#edf5ea" : "rgba(255,255,255,0.06)",
              border: light ? "1px solid #cfdccf" : "1px solid rgba(255,255,255,0.1)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 5,
              cursor: "pointer",
            }}
          >
            <span style={{ width: 16, height: 1.5, background: ink, borderRadius: 99, display: "block" }} />
            <span style={{ width: 16, height: 1.5, background: ink, borderRadius: 99, display: "block" }} />
            <span style={{ width: 16, height: 1.5, background: ink, borderRadius: 99, display: "block" }} />
            {/* Red dot on the hamburger now ONLY signals PENDING
                ADMIN WORK (claims + moderation reports + course
                requests). General unread notifications are not
                shown here anymore — the profile tab is the home
                for those, this dot stays domain-specific. */}
            {isAdmin && adminPending > 0 && (
              <span style={{ position: "absolute", top: 1, right: 1, width: 9, height: 9, borderRadius: "50%", background: "#e8353a", border: `1.5px solid ${light ? "#fff" : "#1c4425"}`, boxShadow: "0 0 6px rgba(232,53,58,0.6)" }} />
            )}
          </button>

          <div style={{ display: "flex", justifyContent: "center" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={light ? "/tour-it-logo-light.png" : "/tour-it-logo-full.png"}
              alt="Tour It"
              style={{ height: 56, width: "auto", cursor: "pointer" }}
              onClick={() => router.push(homePath())}
            />
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button
              onClick={() => router.push("/leaderboards")}
              aria-label="Leaderboards"
              style={{
                position: "relative",
                width: 36,
                height: 36,
                borderRadius: "50%",
                // Match the hamburger's translucent fill so the TopBar's green
                // shows through identically; only the ring color differentiates them
                background: "rgba(255,255,255,0.06)",
                border: "1.5px solid #d4a017",
                boxShadow: "0 0 0 1px rgba(212,160,23,0.25), 0 0 8px rgba(212,160,23,0.18)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              {/* Masters-style leaderboard — keeps leaderboards one tap away even though it's not in the bottom nav */}
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={light ? ink : "rgba(255,255,255,0.9)"} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="4" cy="3" r="1"/>
                <circle cx="20" cy="3" r="1"/>
                <path d="M4 4 Q12 8 20 4"/>
                <path d="M4 4 L4 17 L20 17 L20 4"/>
                <line x1="6" y1="10" x2="18" y2="10"/>
                <line x1="6" y1="13.5" x2="18" y2="13.5"/>
                <line x1="12" y1="17" x2="12" y2="20"/>
                <line x1="10" y1="20" x2="14" y2="20"/>
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Spacer reserves the fixed bar's height so page content starts below it.
          Matches the bar row: paddingTop max(10px, safe-area) + 56px logo
          (tallest cell) + 10px paddingBottom + 1px border. */}
      <div
        aria-hidden
        style={{ height: "calc(max(10px, env(safe-area-inset-top)) + 67px)", flexShrink: 0 }}
      />

      {/* Drawer */}
      {menuOpen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 999 }}>
          <div
            onClick={() => setMenuOpen(false)}
            style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)", WebkitBackdropFilter: "blur(4px)" }}
          />
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: 0,
              width: "min(78vw, 340px)",
              background: "#0a1d12",
              borderRight: "1px solid rgba(77,168,98,0.18)",
              display: "flex",
              flexDirection: "column",
              paddingTop: "max(20px, env(safe-area-inset-top))",
              paddingBottom: "calc(20px + env(safe-area-inset-bottom))",
            }}
          >
            <button
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
              style={{
                position: "absolute",
                top: 18,
                right: 16,
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: 4,
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>

            <div style={{ padding: "12px 24px 18px" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/tour-it-logo-full.png" alt="Tour It" style={{ height: 36, width: "auto" }} />
            </div>

            <div style={{ flex: 1, display: "flex", flexDirection: "column", paddingTop: 4 }}>
              {[
                {
                  label: "Tee Up",
                  icon: (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="9" r="6"/>
                      <circle cx="10" cy="7.2" r="0.6" fill="currentColor" stroke="none"/>
                      <circle cx="14" cy="8.4" r="0.6" fill="currentColor" stroke="none"/>
                      <circle cx="11" cy="10.8" r="0.6" fill="currentColor" stroke="none"/>
                      <circle cx="14.4" cy="11.2" r="0.6" fill="currentColor" stroke="none"/>
                      <line x1="9.5" y1="15.5" x2="14.5" y2="15.5"/>
                      <path d="M10.5 15.5 L12 21 L13.5 15.5"/>
                    </svg>
                  ),
                  onClick: () => { setMenuOpen(false); router.push("/tee-up"); },
                },
                {
                  label: "Play Tour It",
                  icon: (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/>
                      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/>
                      <path d="M4 22h16"/>
                      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/>
                      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/>
                      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>
                    </svg>
                  ),
                  onClick: () => { setMenuOpen(false); router.push("/play"); },
                },
                {
                  label: "Leaderboard",
                  icon: (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="4" cy="3" r="1"/>
                      <circle cx="20" cy="3" r="1"/>
                      <path d="M4 4 Q12 8 20 4"/>
                      <path d="M4 4 L4 17 L20 17 L20 4"/>
                      <line x1="6" y1="10" x2="18" y2="10"/>
                      <line x1="6" y1="13.5" x2="18" y2="13.5"/>
                      <line x1="12" y1="17" x2="12" y2="20"/>
                      <line x1="10" y1="20" x2="14" y2="20"/>
                    </svg>
                  ),
                  onClick: () => { setMenuOpen(false); router.push("/leaderboards"); },
                },
                {
                  label: "Notifications",
                  icon: (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                      <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                    </svg>
                  ),
                  onClick: () => { setMenuOpen(false); router.push("/notifications"); },
                },
                {
                  label: "App Feedback",
                  icon: (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                  ),
                  onClick: () => { setMenuOpen(false); router.push("/feedback"); },
                },
                {
                  label: "About Tour It",
                  icon: (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                    </svg>
                  ),
                  onClick: () => { setMenuOpen(false); router.push("/about"); },
                },
                {
                  label: "Privacy Policy",
                  icon: (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    </svg>
                  ),
                  onClick: () => { setMenuOpen(false); router.push("/privacy"); },
                },
                {
                  label: "Terms of Service",
                  icon: (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                      <polyline points="10 9 9 9 8 9" />
                    </svg>
                  ),
                  onClick: () => { setMenuOpen(false); router.push("/terms"); },
                },
                {
                  label: "Contact Us",
                  icon: (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                      <polyline points="22,6 12,13 2,6" />
                    </svg>
                  ),
                  onClick: () => { setMenuOpen(false); window.location.href = "mailto:corey@touritgolf.com"; },
                },
                // Admin-only entry — only rendered into the array
                // when the logged-in user has User.isAdmin=true. The
                // .filter(Boolean) below removes the null otherwise.
                isAdmin ? {
                  label: adminPending > 0 ? `Admin · ${adminPending} pending` : "Admin",
                  icon: (
                    <span style={{ position: "relative", display: "inline-flex" }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        <path d="M9 12l2 2 4-4" />
                      </svg>
                      {adminPending > 0 && (
                        <span style={{ position: "absolute", top: -2, right: -3, width: 8, height: 8, borderRadius: "50%", background: "#e8353a", border: "1.5px solid #0a1d12", boxShadow: "0 0 6px rgba(232,53,58,0.6)" }} />
                      )}
                    </span>
                  ),
                  onClick: () => { setMenuOpen(false); router.push("/admin"); },
                } : null,
              ].filter((it): it is { label: string; icon: React.ReactElement; onClick: () => void } => it !== null).map((item) => (
                <button
                  key={item.label}
                  onClick={item.onClick}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    padding: "14px 24px",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "rgba(255,255,255,0.82)",
                    fontFamily: "'Outfit', sans-serif",
                    fontSize: 15,
                    fontWeight: 500,
                    textAlign: "left",
                  }}
                >
                  <span style={{ color: "#4da862", flexShrink: 0 }}>{item.icon}</span>
                  {item.label}
                </button>
              ))}
            </div>

            {signedIn && (
              <button
                onClick={() => { setMenuOpen(false); router.push("/invite"); }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  padding: "14px 24px",
                  background: "rgba(77,168,98,0.08)",
                  border: "none",
                  borderTop: "1px solid rgba(77,168,98,0.2)",
                  cursor: "pointer",
                  color: "#4da862",
                  fontFamily: "'Outfit', sans-serif",
                  fontSize: 15,
                  fontWeight: 600,
                  textAlign: "left",
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                Invite Friends
              </button>
            )}

            {signedIn && (
              <button
                onClick={async () => {
                  setMenuOpen(false);
                  const supabase = createClient();
                  await supabase.auth.signOut();
                  router.push("/login");
                }}
                aria-label="Log out"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  padding: "14px 24px",
                  background: "none",
                  border: "none",
                  borderTop: "1px solid rgba(255,255,255,0.07)",
                  cursor: "pointer",
                  color: "rgba(255,100,100,0.8)",
                  fontFamily: "'Outfit', sans-serif",
                  fontSize: 15,
                  fontWeight: 500,
                  textAlign: "left",
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                Log Out
              </button>
            )}
          </div>
        </div>
      )}

    </>
  );
}
