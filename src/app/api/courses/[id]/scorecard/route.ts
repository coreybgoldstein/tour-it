import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { rateLimit } from "@/lib/rateLimit";

// POST /api/courses/[id]/scorecard
//
// Community scorecard edits (par / yardage / handicap per hole, slope and
// rating per tee color, and the scorecard photo). Signed-in users only.
// Hole and TeeBox rows are no longer writable from the browser (see the
// security lockdown migration), so every community edit goes through here,
// where it is validated and rate limited before it is written with the
// server key.

type HoleIn = { id?: string; holeNumber?: number; par?: number | null; yardage?: number | null; handicapRank?: number | null };
type TeeIn = { color?: string; slope?: number | null; rating?: number | null };
const TEE_COLORS = new Set(["BLACK", "BLUE", "WHITE", "GOLD", "RED", "GREEN", "CUSTOM"]);

function intIn(v: unknown, min: number, max: number): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  if (!Number.isInteger(n) || n < min || n > max) throw new Error("out of range");
  return n;
}
function numIn(v: unknown, min: number, max: number): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < min || n > max) throw new Error("out of range");
  return n;
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id: courseId } = await params;
  if (!courseId) return NextResponse.json({ error: "Missing course id" }, { status: 400 });

  if (!rateLimit(`course-scorecard:${user.id}`, 20, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many edits — try again later" }, { status: 429 });
  }

  let body: { holes?: HoleIn[]; tees?: TeeIn[]; scorecardImageUrl?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Bad JSON" }, { status: 400 }); }

  const admin = createAdminClient();
  const { data: course } = await admin.from("Course").select("id").eq("id", courseId).maybeSingle();
  if (!course) return NextResponse.json({ error: "Course not found" }, { status: 404 });

  // Scorecard photo: only accept a file from our own public photos bucket.
  if (typeof body.scorecardImageUrl === "string") {
    const prefix = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/tour-it-photos/scorecards/`;
    if (!body.scorecardImageUrl.startsWith(prefix)) {
      return NextResponse.json({ error: "Invalid scorecard image" }, { status: 400 });
    }
    const { error } = await admin.from("Course")
      .update({ scorecardImageUrl: body.scorecardImageUrl, updatedAt: new Date().toISOString() })
      .eq("id", courseId);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const holesIn = Array.isArray(body.holes) ? body.holes.slice(0, 36) : [];
  const teesIn = Array.isArray(body.tees) ? body.tees.slice(0, 12) : [];

  const { data: existing } = await admin.from("Hole").select("id, holeNumber, yardage").eq("courseId", courseId);
  const existingById = new Map((existing ?? []).map((h: any) => [h.id, h]));
  const existingByNum = new Map((existing ?? []).map((h: any) => [h.holeNumber, h]));

  const saved: Array<{ id: string; holeNumber: number; par: number | null; yardage: number | null; handicapRank: number | null }> = [];
  try {
    const now = new Date().toISOString();
    for (const h of holesIn) {
      const holeNumber = intIn(h.holeNumber, 1, 36);
      if (holeNumber === null) throw new Error("holeNumber required");
      const par = intIn(h.par, 0, 7) ?? 0; // Hole.par is NOT NULL
      const yardage = intIn(h.yardage, 0, 800);
      const handicapRank = intIn(h.handicapRank, 1, 18);
      const match = (h.id && existingById.get(h.id)) || existingByNum.get(holeNumber);
      if (match) {
        const { error } = await admin.from("Hole").update({ par, yardage, handicapRank, updatedAt: now }).eq("id", match.id).eq("courseId", courseId);
        if (error) throw error;
        saved.push({ id: match.id, holeNumber, par, yardage, handicapRank });
      } else {
        const newId = crypto.randomUUID();
        const { error } = await admin.from("Hole").insert({ id: newId, courseId, holeNumber, par, yardage, handicapRank, uploadCount: 0, createdAt: now, updatedAt: now });
        if (error) throw error;
        saved.push({ id: newId, holeNumber, par, yardage, handicapRank });
      }
    }

    const holesForTees = saved.length ? saved : (existing ?? []).map((h: any) => ({ id: h.id, yardage: h.yardage }));
    const teesOut: Array<{ color: string; slope: number | null; rating: number | null }> = [];
    for (const t of teesIn) {
      if (typeof t.color !== "string" || !TEE_COLORS.has(t.color)) throw new Error("bad tee color");
      const slope = intIn(t.slope, 55, 155);
      const rating = numIn(t.rating, 40, 85);
      if (slope === null && rating === null) continue;
      const { data: existingTees } = await admin.from("TeeBox").select("id, holeId, yardage").eq("courseId", courseId).eq("color", t.color);
      const exByHole = new Map((existingTees ?? []).map((r: any) => [r.holeId, r]));
      const rows = holesForTees.map((h: any) => {
        const ex = exByHole.get(h.id);
        return { id: ex?.id ?? crypto.randomUUID(), courseId, holeId: h.id, color: t.color, yardage: ex?.yardage ?? h.yardage ?? 0, slope, rating, updatedAt: now };
      });
      if (rows.length) {
        const { error } = await admin.from("TeeBox").upsert(rows, { onConflict: "holeId,color" });
        if (error) throw error;
      }
      teesOut.push({ color: t.color, slope, rating });
    }

    return NextResponse.json({ ok: true, holes: saved, tees: teesOut });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message === "out of range" ? "A value is out of range" : (e?.message ?? "Save failed") }, { status: 400 });
  }
}
