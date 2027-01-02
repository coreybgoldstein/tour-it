"use client";

import BackButton from "@/components/BackButton";

export default function PrivacyPage() {
  return (
    <div style={{ minHeight: "100svh", background: "#07100a", color: "#fff", fontFamily: "'Outfit', sans-serif" }}>
      {/* Header */}
      <div style={{ position: "sticky", top: 0, zIndex: 10, background: "#07100a", borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "calc(14px + env(safe-area-inset-top)) 20px 14px", display: "flex", alignItems: "center", gap: 12 }}>
        <BackButton fallback="/" />
        <span style={{ fontSize: 15, fontWeight: 600, color: "#fff" }}>Privacy Policy</span>
      </div>

      <div style={{ maxWidth: 640, margin: "0 auto", padding: "32px 24px 80px" }}>
        {/* Logo + intro */}
        <div style={{ marginBottom: 36 }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: "#fff", fontFamily: "'Playfair Display', serif", marginBottom: 8 }}>Tour It</div>
          <div style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", lineHeight: 1.6 }}>
            Last updated: January 2027
          </div>
          <div style={{ marginTop: 16, fontSize: 14, color: "rgba(255,255,255,0.65)", lineHeight: 1.7 }}>
            Tour It is a golf course scouting platform. We built this for golfers. Here's exactly what we collect, why, and how we use it — including advertising.
          </div>
        </div>

        <Section title="What we collect">
          <Item label="Account info" value="Your email address and the username and profile details you choose to provide (display name, handicap, home course)." />
          <Item label="Name, email and phone number for group trips" value="Joining or starting a group trip takes a name and an email, so we can reach you about that trip. You can add a phone number if you'd like texts, and we keep when you agreed. Everyone with the group link sees your name. Your captain can see that you get updates. Nobody in the group sees your email or number. You can turn emails off on your trip page." />
          <Item label="Bookings and travel plans" value="Tee times, where you're staying, rides and flights added to a group trip show to anyone with the group link. Confirmation numbers only show to your captain, and to the travel company if it added the booking. If someone pastes in a confirmation or forwards one to your trip's email address, an outside AI service reads it to pull out the details. We take out card numbers first. We don't save pasted emails. Forwarded ones are held by the service that receives our email, and we only save the details." />
          <Item label="Food allergies and diets" value="If your captain adds them to a group trip, they're saved with the trip. The rest of the group doesn't see them. If the captain asks for quotes, we share them with the golf travel companies so they can plan meals, without names. The AI service that suggests trips can read them too. Please leave names out." />
          <Item label="Uploaded content" value="Videos and photos you upload to the platform, including any metadata embedded in those files." />
          <Item label="GPS coordinates" value="When you upload a clip, we may extract GPS coordinates from the video or photo metadata to suggest the correct course and hole. These coordinates are stored with your clip to improve hole suggestions over time." />
          <Item label="Usage data" value="Basic interaction data (likes, comments, saves) to power the feed and course rankings." />
        </Section>

        <Section title="How we use it">
          <Item label="To run the platform" value="Your content and account info power the course scouting experience — the feed, course pages, hole grids, and scout notes." />
          <Item label="To improve hole suggestions" value="GPS data from uploads is used to refine which hole a clip belongs to, making the upload experience smarter over time." />
          <Item label="To send notifications" value="If you opt in, we may send push notifications for likes, comments, and follows." />
          <Item label="To show relevant advertising" value="Tour It is ad-supported. We may use information about how you use the platform — such as courses you browse, clips you watch, and general location — to serve ads that are relevant to you. This helps keep Tour It free." />
          <Item label="To improve ad relevance" value="We may work with advertising partners who use aggregated or anonymized usage data to measure ad performance and improve targeting. This data does not directly identify you by name." />
        </Section>

        <Section title="What we don't do">
          <div style={{ fontSize: 14, color: "rgba(255,255,255,0.65)", lineHeight: 1.8 }}>
            <div style={{ display: "flex", gap: 10, marginBottom: 8 }}>
              <span style={{ color: "#4da862", flexShrink: 0 }}>✓</span>
              <span>We do not sell your personal information (name, email, account data) to third parties.</span>
            </div>
            <div style={{ display: "flex", gap: 10, marginBottom: 8 }}>
              <span style={{ color: "#4da862", flexShrink: 0 }}>✓</span>
              <span>We do not share your personal information with other users without your consent.</span>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <span style={{ color: "#4da862", flexShrink: 0 }}>✓</span>
              <span>We do not build individual profiles to sell to data brokers.</span>
            </div>
          </div>
        </Section>

        <Section title="Text messages">
          <div style={{ fontSize: 14, color: "rgba(255,255,255,0.65)", lineHeight: 1.7 }}>
            We only text you if you ask us to. Texts are about your golf trip: voting reminders, changes and what&apos;s coming up. How many you get depends on the trip. Message and data rates may apply. Reply STOP to end them or HELP for help. We do not sell or share your SMS opt-in data or personal information with third parties for marketing purposes. That includes your mobile number and the fact that you agreed to texts. Only the service that delivers our texts gets your number.
          </div>
        </Section>

        <Section title="Infrastructure">
          <div style={{ fontSize: 14, color: "rgba(255,255,255,0.65)", lineHeight: 1.7 }}>
            Tour It is hosted on <span style={{ color: "rgba(255,255,255,0.85)" }}>Vercel</span> and uses <span style={{ color: "rgba(255,255,255,0.85)" }}>Supabase</span> for database storage and media storage. Both are industry-standard, SOC 2 compliant platforms. Your uploaded videos and photos are stored in Supabase Storage.
          </div>
        </Section>

        <Section title="Your rights">
          <div style={{ fontSize: 14, color: "rgba(255,255,255,0.65)", lineHeight: 1.7 }}>
            You can delete your clips and account at any time from your profile. If you want a copy of your data or have any other requests, contact us directly.
          </div>
        </Section>

        <Section title="Contact">
          <div style={{ fontSize: 14, color: "rgba(255,255,255,0.65)", lineHeight: 1.7 }}>
            Questions about privacy? Email us at{" "}
            <a href="mailto:corey@touritgolf.com" style={{ color: "#4da862", textDecoration: "none" }}>corey@touritgolf.com</a>
            . We'll respond within a few business days.
          </div>
        </Section>

        <div style={{ marginTop: 48, paddingTop: 24, borderTop: "1px solid rgba(255,255,255,0.07)", fontSize: 12, color: "rgba(255,255,255,0.25)", textAlign: "center" }}>
          © {new Date().getFullYear()} Tour It · touritgolf.com
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 36 }}>
      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#4da862", marginBottom: 14 }}>
        {title}
      </div>
      <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "16px 18px", display: "flex", flexDirection: "column", gap: 14 }}>
        {children}
      </div>
    </div>
  );
}

function Item({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div style={{ fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,0.85)", marginBottom: 3 }}>{label}</div>
      <div style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", lineHeight: 1.6 }}>{value}</div>
    </div>
  );
}
