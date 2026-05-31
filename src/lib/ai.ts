import type { Job } from "./types";

const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";

const PROFILE = `
지원자 프로필:
- 현직: 건강기능식품 OEM/ODM 제조사 글로벌 비즈니스 팀장
- 경력: K-브랜드 D2C 마케팅, 해외영업(바이어 개발·수출), 팀 리더십
- 전직: 독립 사업 (보디케어 코스메틱 브랜드, Amazon US 진출)
- 자격: OPIc AL, TOEIC 940, 국제무역사 1급
- 목표: 10~50인 성장 기업의 브랜드기획·해외영업 팀장
`;

async function gemini(prompt: string): Promise<string> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const res = await fetch(`${GEMINI_API_URL}?key=${process.env.GEMINI_API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { maxOutputTokens: 1000, temperature: 0.3 },
    }),
  });
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error?.message || "Gemini API request failed");
  }

  return data.candidates?.[0]?.content?.parts?.[0]?.text || "";
}

// ── 공고 적합도 분석 ───────────────────────────────────────
export async function analyzeJob(job: Partial<Job>): Promise<string> {
  return gemini(`이직 컨설턴트로서 아래 공고를 분석해줘.
${PROFILE}
공고: ${job.company} / ${job.title} / 태그: ${job.tags?.join(",")} / 연봉: ${job.salary}

반드시 아래 형식으로만 답해:
**적합도 이유** (2줄 이내)
**강점** (bullet 2개)
**주의사항** (bullet 1개)
**한줄 지원 전략**`);
}

// ── fit 점수 산정 ──────────────────────────────────────────
export async function scoreFit(jobs: Partial<Job>[]): Promise<number[]> {
  const text = await gemini(`${PROFILE}
아래 공고들의 적합도를 50~98 사이 정수로 산정해서 JSON 배열로만 반환. 예: [85, 72, 90]
설명 없이 배열만 출력.

${jobs.map((j, i) => `${i + 1}. ${j.company} - ${j.title}`).join("\n")}`);

  const match = text.match(/\[[\d,\s]+\]/);
  return match ? JSON.parse(match[0]) : jobs.map(() => 70);
}
