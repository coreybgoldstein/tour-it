// Puts Theegala's research on the course pages. It only fills blanks: anything a
// course already has stays as it is, and it never adds a course. Pictures are
// copied into our own storage, so nothing breaks when a club changes its site.
import type { SupabaseClient } from "@supabase/supabase-js";
import sharp from "sharp";

export type CoursePage = {
  id: string; web?: string; description?: string; year?: number; access?: "PUBLIC" | "SEMI_PRIVATE" | "PRIVATE"; phone?: string; zip?: string;
  /** Where the picture is now. */ logo?: string; cover?: string;
  /** Set when someone looked and the artwork needs one or the other. */ logoBg?: "dark" | "light";
};
type Row = { id: string; websiteUrl: string | null; description: string | null; yearEstablished: number | null; courseType: string | null; phone: string | null; zipCode: string | null; logoUrl: string | null; coverImageUrl: string | null };
const COLS = "id, websiteUrl, description, yearEstablished, courseType, phone, zipCode, logoUrl, coverImageUrl";
const BUCKET = "tour-it-photos";

/** The app shows logos in a white circle, so white artwork would vanish. Every logo gets a solid square with room around it. */
export async function logoTile(src: Buffer, want?: "dark" | "light"): Promise<Buffer> {
  const art = await sharp(src, { density: 300 }).trim({ threshold: 6 }).png().toBuffer().catch(() => sharp(src, { density: 300 }).png().toBuffer());
  const { data, info } = await sharp(art).ensureAlpha().resize(64, 64, { fit: "inside" }).raw().toBuffer({ resolveWithObject: true });
  let light = 0, dark = 0, solid = 0;
  for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 100) { const l = 0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2]; solid++; if (l > 205) light++; else if (l < 90) dark++; }
  const seeThrough = solid < info.width * info.height * 0.97, corner = [data[0], data[1], data[2]];
  const background = seeThrough ? ((want ? want === "dark" : light > solid * 0.45 || (light > solid * 0.15 && dark < solid * 0.12)) ? "#12351f" : "#ffffff") : { r: corner[0], g: corner[1], b: corner[2] };
  const size = await sharp(art).metadata(), grow = Math.min(2.2, 410 / Math.max(size.width ?? 410, size.height ?? 410), 482 / Math.hypot(size.width ?? 410, size.height ?? 410)); // corners stay inside the circle
  const fit = await sharp(art).resize(Math.max(1, Math.round((size.width ?? 410) * grow)), Math.max(1, Math.round((size.height ?? 410) * grow)), { kernel: "lanczos3" }).png().toBuffer();
  return sharp({ create: { width: 512, height: 512, channels: 3, background } }).composite([{ input: fit, gravity: "centre" }]).webp({ quality: 90 }).toBuffer();
}
export const coverPhoto = (src: Buffer): Promise<Buffer> => sharp(src).rotate().resize(2000, 2000, { fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();

async function grab(url: string) {
  const r = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { "User-Agent": "Mozilla/5.0 (compatible; TourItBot/1.0; +https://www.touritgolf.com)" } });
  if (!r.ok) throw new Error(`${r.status}`);
  const b = Buffer.from(await r.arrayBuffer());
  if (b.length < 300 || b.length > 20_000_000) throw new Error("size");
  return b;
}

/** Fills what's blank on one course. Returns the fields it filled. */
async function fill(sb: SupabaseClient, p: CoursePage, row: Row): Promise<string[]> {
  const done: string[] = [];
  // The "is null" check runs in the database too, so an edit made this minute still wins.
  const set = async (col: keyof Row, value: string | number | undefined) => {
    if (value == null || row[col] != null) return;
    const { data, error } = await sb.from("Course").update({ [col]: value, updatedAt: new Date().toISOString() }).eq("id", p.id).is(col, null).select("id");
    if (error) throw new Error(`${col}: ${error.message}`);
    if (data?.length) done.push(col);
  };
  await set("websiteUrl", p.web); await set("description", p.description); await set("yearEstablished", p.year);
  await set("courseType", p.access); await set("phone", p.phone); await set("zipCode", p.zip);
  for (const [col, url, name, make] of [["logoUrl", p.logo, "logo", logoTile], ["coverImageUrl", p.cover, "cover", coverPhoto]] as const) {
    if (!url || row[col] != null) continue;
    try {
      const path = `course-images/${p.id}-${name}.webp`, { error } = await sb.storage.from(BUCKET).upload(path, await make(await grab(url), p.logoBg), { contentType: "image/webp", upsert: true });
      if (error) throw new Error(error.message);
      await set(col, sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl);
    } catch (e) { console.error(`[course-pages] ${p.id} ${name}`, e instanceof Error ? e.message : e); }
  }
  return done;
}

/** Works through the research until the time runs out. Starts somewhere new each day, so one stubborn site can't hold up the rest. */
export async function fillCoursePages(sb: SupabaseClient, pages: CoursePage[], ms: number, day = Math.floor(Date.now() / 86400000)) {
  const stop = Date.now() + ms, rows = new Map<string, Row>();
  for (let i = 0; i < pages.length; i += 150) {
    const { data, error } = await sb.from("Course").select(COLS).in("id", pages.slice(i, i + 150).map((p) => p.id));
    if (error) throw new Error(error.message);
    for (const r of (data ?? []) as Row[]) rows.set(r.id, r);
  }
  const todo = pages.filter((p) => {
    const r = rows.get(p.id);
    return r && ((p.web && !r.websiteUrl) || (p.description && !r.description) || (p.year && !r.yearEstablished) || (p.access && !r.courseType) || (p.phone && !r.phone) || (p.zip && !r.zipCode) || (p.logo && !r.logoUrl) || (p.cover && !r.coverImageUrl));
  });
  const from = todo.length ? (day * 97) % todo.length : 0, queue = [...todo.slice(from), ...todo.slice(0, from)];
  const filled: Record<string, number> = {}; let courses = 0, failed = 0;
  await Promise.all(Array.from({ length: 12 }, async () => {
    while (queue.length && Date.now() < stop) {
      const p = queue.shift()!;
      try { const f = await fill(sb, p, rows.get(p.id)!); if (f.length) courses++; for (const k of f) filled[k] = (filled[k] ?? 0) + 1; }
      catch (e) { failed++; console.error(`[course-pages] ${p.id}`, e instanceof Error ? e.message : e); }
    }
  }));
  return { waiting: todo.length, courses, filled, failed, left: queue.length };
}
