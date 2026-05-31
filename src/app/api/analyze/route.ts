import { NextRequest, NextResponse } from "next/server";
import { analyzeJob } from "@/lib/ai";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const job = await req.json();
  try {
    const analysis = await analyzeJob(job);
    return NextResponse.json({ analysis });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
