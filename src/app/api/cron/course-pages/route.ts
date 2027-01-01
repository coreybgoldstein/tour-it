// A few times a night: put Theegala's course research on the course pages. Fills blanks only.
import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
import { fillCoursePages, type CoursePage } from "@/lib/coursePages";
import batch1 from "@/data/course-pages/batch-1.json";
import batch2 from "@/data/course-pages/batch-2.json";

export const maxDuration = 300;
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  if (!process.env.CRON_SECRET || req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { autoRefreshToken: false, persistSession: false } });
  return NextResponse.json(await fillCoursePages(sb, [...batch1, ...batch2] as CoursePage[], 240_000));
}
