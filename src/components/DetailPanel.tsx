"use client";
import { useState } from "react";
import type { Job, JobStatus } from "@/lib/types";

const STATUS_OPTIONS: JobStatus[] = ["미검토","관심","지원예정","지원완료","서류통과","불합격"];
const STATUS_COLORS: Record<string, string> = {
  "미검토":"#9CA3AF","관심":"#F59E0B","지원예정":"#8B5CF6",
  "지원완료":"#3B82F6","서류통과":"#10B981","불합격":"#EF4444",
};
const PLATFORM_COLORS: Record<string, string> = {
  "사람인":"#FF5733","잡코리아":"#00B4CC","원티드":"#3366FF","링크드인":"#0A66C2"
};

export default function DetailPanel({ job, onStatusChange, onSaveMemo }: {
  job: Job;
  onStatusChange: (id: string, s: JobStatus) => void;
  onSaveMemo: (id: string, m: string) => void;
}) {
  const [analysis, setAnalysis] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [memo, setMemo] = useState(job.memo || "");
  const pc = PLATFORM_COLORS[job.platform] || "#4F6EF7";
  const dl = Math.ceil((new Date(job.deadline).getTime() - Date.now()) / 86400000);

  const handleAnalyze = async () => {
    setAnalyzing(true); setAnalysis("");
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(job),
      });
      const data = await res.json();
      setAnalysis(data.analysis || data.error || "분석 실패");
    } catch { setAnalysis("오류 발생"); }
    setAnalyzing(false);
  };

  return (
    <aside className="w-80 border-l border-slate-200 bg-white overflow-y-auto shrink-0 p-5 flex flex-col gap-4">
      {/* 헤더 */}
      <div>
        <div className="text-base font-bold text-slate-800 mb-0.5">{job.title}</div>
        <div className="text-sm text-slate-500 mb-3">{job.company}</div>

        {/* 공고 직링크 버튼 */}
        <a href={job.jobUrl} target="_blank" rel="noreferrer"
          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-bold text-white mb-3 transition-all"
          style={{ background: `linear-gradient(135deg, ${pc}, ${pc}99)`, boxShadow: `0 4px 12px ${pc}44` }}>
          {job.platform}에서 공고 보기 ↗
        </a>

        <div className="flex flex-wrap gap-1.5">
          {[`📍 ${job.location}`, `💰 ${job.salary}`, `📅 D-${dl}`].map(t => (
            <span key={t} className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 border border-slate-200">{t}</span>
          ))}
        </div>
      </div>

      {/* 상태 */}
      <div>
        <div className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold mb-2">진행 상태</div>
        <div className="flex flex-wrap gap-1.5">
          {STATUS_OPTIONS.map(s => (
            <button key={s} onClick={() => onStatusChange(job.id, s)}
              className="px-2.5 py-1 rounded-full text-xs font-semibold border transition-all"
              style={{
                background: job.status === s ? STATUS_COLORS[s] + "20" : "#F8FAFC",
                color: job.status === s ? STATUS_COLORS[s] : "#9CA3AF",
                borderColor: job.status === s ? STATUS_COLORS[s] : "#E2E8F0",
              }}>{s}</button>
          ))}
        </div>
      </div>

      {/* AI 분석 */}
      <div>
        <button onClick={handleAnalyze} disabled={analyzing}
          className="w-full py-2.5 rounded-xl text-sm font-bold text-white mb-2.5 transition-all"
          style={{ background: analyzing ? "#E5E7EB" : "linear-gradient(135deg,#4F6EF7,#7C3AED)", color: analyzing ? "#9CA3AF" : "#fff", boxShadow: analyzing ? "none" : "0 4px 14px #4F6EF744" }}>
          {analyzing ? "✨ 분석 중..." : "✨ AI 적합도 분석"}
        </button>
        {analysis && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs leading-relaxed text-slate-700 whitespace-pre-wrap">{analysis}</div>
        )}
      </div>

      {/* 메모 */}
      <div>
        <div className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold mb-2">메모</div>
        <textarea value={memo} onChange={e => setMemo(e.target.value)}
          placeholder="지원 전략, 면접 후기 등..."
          className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs leading-relaxed text-slate-700 resize-y min-h-20 outline-none focus:border-blue-400 transition-colors"
        />
        <button onClick={() => onSaveMemo(job.id, memo)}
          className="w-full mt-2 py-2 rounded-xl text-xs font-bold text-blue-600 bg-blue-50 border border-blue-200 hover:bg-blue-100 transition-all">
          저장
        </button>
      </div>
    </aside>
  );
}
