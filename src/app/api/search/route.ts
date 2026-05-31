import { NextRequest, NextResponse } from "next/server";
import { crawlWanted, crawlSaramin, crawlJobkorea } from "@/lib/crawler";
import { scoreFit } from "@/lib/ai";
import type { Job } from "@/lib/types";

export const maxDuration = 60;
export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const keyword = req.nextUrl.searchParams.get("keyword") ?? "";
  if (!keyword) return NextResponse.json({ error: "keyword required" }, { status: 400 });

  const encoder = new TextEncoder();
  const deadline30 = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);

  // ── TransformStream으로 SSE 스트림 생성 ──────────────────
  const { readable, writable } = new TransformStream();
  const writer = writable.getWriter();

  const send = async (data: object) => {
    try {
      await writer.write(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
    } catch { /* 클라이언트 연결 끊김 */ }
  };

  // ── 플랫폼별 크롤링을 병렬로 실행, 끝나는 즉시 전송 ─────
  const crawlAndStream = async (
    name: Job["platform"],
    fn: (kw: string) => Promise<Partial<Job>[]>
  ) => {
    try {
      await send({ type: "status", message: `🔍 ${name} 검색 중...` });
      const raw = await fn(keyword);

      if (!raw.length) {
        await send({ type: "status", message: `⚠️ ${name} — 결과 없음` });
        return;
      }

      // fit 점수 산정 후 즉시 클라이언트로 전송
      const scores = await scoreFit(raw);
      const jobs: Job[] = raw.map((j, i) => ({
        id:        `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        title:     j.title    ?? "직무명 미상",
        company:   j.company  ?? "",
        keyword,
        platform:  (j.platform ?? name) as Job["platform"],
        location:  j.location ?? "서울",
        salary:    j.salary   ?? "협의",
        deadline:  j.deadline ?? deadline30,
        tags:      j.tags     ?? [],
        fit:       Math.min(98, Math.max(50, scores[i] ?? 70)),
        jobUrl:    j.jobUrl   ?? "#",
        status:    "미검토",
        memo:      "",
        isNew:     true,
        crawledAt: new Date().toISOString(),
      }));

      // 공고 도착하는 즉시 전송 — 다른 플랫폼 안 기다림
      await send({ type: "jobs", platform: name, jobs });
      await send({ type: "status", message: `✅ ${name} — ${jobs.length}개 수집` });

    } catch (err) {
      await send({ type: "status", message: `❌ ${name}: ${(err as Error).message.slice(0, 60)}` });
    }
  };

  // 응답을 먼저 반환하고, 백그라운드에서 병렬 크롤링 실행
  const crawlPromise = Promise.all([
    crawlAndStream("원티드",   crawlWanted),
    crawlAndStream("사람인",   crawlSaramin),
    crawlAndStream("잡코리아", crawlJobkorea),
  ]).then(async () => {
    await send({ type: "done" });
    await writer.close();
  }).catch(async () => {
    await send({ type: "done" });
    await writer.close().catch(() => {});
  });

  // SSE 스트림 응답 반환 (크롤링은 백그라운드 계속)
  void crawlPromise;

  return new NextResponse(readable, {
    headers: {
      "Content-Type":      "text/event-stream",
      "Cache-Control":     "no-cache, no-transform",
      "Connection":        "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
