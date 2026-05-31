"use client";
import { useState } from "react";
import type { Job, JobStatus } from "@/lib/types";

const PLATFORM_COLORS: Record<string, string> = {
  "사람인":"#FF5733","잡코리아":"#00B4CC","원티드":"#3366FF","링크드인":"#0A66C2"
};
const STATUS_COLORS: Record<string, string> = {
  "미검토":"#9CA3AF","관심":"#F59E0B","지원예정":"#8B5CF6",
  "지원완료":"#3B82F6","서류통과":"#10B981","불합격":"#EF4444",
};
const STATUS_OPTIONS: JobStatus[] = ["미검토","관심","지원예정","지원완료","서류통과","불합격"];
const KW_COLORS = ["#4F6EF7","#F472B6","#10B981","#F59E0B","#8B5CF6","#0EA5E9"];

interface Props {
  jobs: Job[];
  allJobs: Job[];
  selectedJob: Job | null;
  checkedIds: string[];
  showOnlyNew: boolean;
  sortBy: string;
  isSearching: boolean;
  onSelect: (j: Job) => void;
  onToggleCheck: (id: string) => void;
  onToggleAll: () => void;
  onBulkUpdate: (s: JobStatus) => void;
  onShowOnlyNew: (v: boolean) => void;
  onSortBy: (v: string) => void;
  onSearch: (kw: string) => void;
  keywords: string[];
}

export default function JobList({ jobs, selectedJob, checkedIds, showOnlyNew, sortBy, isSearching, onSelect, onToggleCheck, onToggleAll, onBulkUpdate, onShowOnlyNew, onSortBy, onSearch, keywords, allJobs }: Props) {
  const [bulkStatus, setBulkStatus] = useState<JobStatus | "">("");
  const [bulkDone, setBulkDone] = useState(false);

  const handleBulk = () => {
    if (!bulkStatus || checkedIds.length === 0) return;
    onBulkUpdate(bulkStatus as JobStatus);
    setBulkDone(true);
    setTimeout(() => { setBulkDone(false); setBulkStatus(""); }, 1500);
  };

  const daysLeft = (d: string) => Math.ceil((new Date(d).getTime() - Date.now()) / 86400000);
  const isAllChecked = jobs.length > 0 && jobs.every(j => checkedIds.includes(j.id));

  return (
    <div className="flex-1 overflow-y-auto">
      {/* 툴바 */}
      <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-2 flex items-center justify-between gap-3 flex-wrap z-10">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-xs text-slate-400 font-semibold">{jobs.length}개 공고</span>
          <label className="flex items-center gap-1.5 text-xs cursor-pointer" style={{ color: showOnlyNew ? "#4F6EF7" : "#9CA3AF" }}>
            <input type="checkbox" checked={showOnlyNew} onChange={e => onShowOnlyNew(e.target.checked)} className="accent-blue-500" />
            신규만
          </label>
          {checkedIds.length > 0 && (
            <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-xl px-3 py-1">
              <span className="text-xs font-bold text-blue-600">{checkedIds.length}개 선택</span>
              <select value={bulkStatus} onChange={e => setBulkStatus(e.target.value as JobStatus | "")}
                className="text-xs bg-white border border-slate-200 rounded-lg px-2 py-1 cursor-pointer">
                <option value="">상태 선택</option>
                {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <button onClick={handleBulk} disabled={!bulkStatus || bulkDone}
                className="text-xs font-bold px-3 py-1 rounded-lg text-white transition-all"
                style={{ background: bulkDone ? "#10B981" : bulkStatus ? "#4F6EF7" : "#D1D5DB" }}>
                {bulkDone ? "✓" : "적용"}
              </button>
              <button onClick={() => { /* clear */ }} className="text-slate-400 text-sm">✕</button>
            </div>
          )}
        </div>
        <select value={sortBy} onChange={e => onSortBy(e.target.value)}
          className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 cursor-pointer">
          <option value="fit">적합도순</option>
          <option value="deadline">마감임박순</option>
        </select>
      </div>

      <div className="p-5 flex flex-col gap-2">
        {/* 빈 상태 */}
        {allJobs.length === 0 && !isSearching && (
          <div className="flex flex-col items-center justify-center h-72 gap-4 text-slate-400">
            <div className="text-5xl">🎯</div>
            <div className="text-base font-bold text-slate-600">공고를 검색해 보세요</div>
            <div className="text-sm text-center leading-relaxed">키워드 버튼을 누르면 실시간으로 공고를 가져옵니다</div>
            <div className="flex gap-2 flex-wrap justify-center mt-1">
              {keywords.map((k, i) => (
                <button key={k} onClick={() => onSearch(k)}
                  className="px-4 py-2 rounded-full text-sm font-bold border transition-all"
                  style={{ background: KW_COLORS[i % KW_COLORS.length] + "15", color: KW_COLORS[i % KW_COLORS.length], borderColor: KW_COLORS[i % KW_COLORS.length] + "44" }}>
                  {k} →
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 전체 선택 */}
        {jobs.length > 0 && (
          <div className="flex items-center gap-2 px-4 py-1">
            <input type="checkbox" checked={isAllChecked} onChange={onToggleAll} className="accent-blue-500 w-3.5 h-3.5 cursor-pointer" />
            <span className="text-xs text-slate-400 cursor-pointer" onClick={onToggleAll}>
              {isAllChecked ? "전체 해제" : `전체 선택 (${jobs.length}개)`}
            </span>
          </div>
        )}

        {/* 공고 카드 */}
        {jobs.map(job => {
          const dl = daysLeft(job.deadline);
          const isChecked = checkedIds.includes(job.id);
          const isSel = selectedJob?.id === job.id;
          const pc = PLATFORM_COLORS[job.platform] || "#4F6EF7";
          return (
            <div key={job.id} onClick={() => onSelect(job)}
              className="rounded-2xl p-3.5 cursor-pointer transition-all relative overflow-hidden border"
              style={{
                background: isChecked ? "#EEF2FF" : isSel ? "#F5F3FF" : "#fff",
                borderColor: isChecked ? "#93C5FD" : isSel ? "#C4B5FD" : "#E2E8F0",
                boxShadow: isSel ? "0 4px 16px #A78BFA22" : "0 1px 3px #0000000A",
              }}>
              {/* 좌측 컬러 바 */}
              <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl"
                style={{ background: job.fit >= 90 ? "#10B981" : job.fit >= 80 ? "#F59E0B" : "#D1D5DB" }} />

              <div className="flex justify-between items-start mb-2 pl-2">
                <div className="flex items-start gap-2 flex-1 min-w-0">
                  <input type="checkbox" checked={isChecked} onChange={() => onToggleCheck(job.id)}
                    onClick={e => e.stopPropagation()} className="accent-blue-500 w-3.5 h-3.5 mt-1 cursor-pointer shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                      {job.isNew && <span className="text-[10px] font-bold text-white bg-gradient-to-r from-blue-500 to-violet-500 px-1.5 py-0.5 rounded">NEW</span>}
                      <span className="text-sm font-semibold text-slate-800">{job.title}</span>
                    </div>
                    <div className="text-xs text-slate-500">{job.company} · {job.location}</div>
                  </div>
                </div>
                <div className="text-right shrink-0 ml-3 rounded-xl px-2.5 py-1.5 min-w-12"
                  style={{ background: job.fit >= 90 ? "#ECFDF5" : job.fit >= 80 ? "#FFFBEB" : "#F8FAFC" }}>
                  <div className="text-lg font-bold" style={{ color: job.fit >= 90 ? "#10B981" : job.fit >= 80 ? "#F59E0B" : "#9CA3AF" }}>{job.fit}%</div>
                  <div className="text-[10px] text-slate-400">적합도</div>
                </div>
              </div>

              <div className="flex gap-1.5 items-center flex-wrap pl-2">
                {job.tags.map(t => (
                  <span key={t} className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200">{t}</span>
                ))}
                <div className="ml-auto flex items-center gap-2 shrink-0">
                  {/* 실제 공고 직링크 */}
                  <a href={job.jobUrl} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()}
                    className="text-[11px] font-bold px-2 py-0.5 rounded-full border flex items-center gap-1"
                    style={{ color: pc, borderColor: pc + "44", background: pc + "12" }}>
                    {job.platform} ↗
                  </a>
                  <span className="text-[11px]" style={{ color: dl <= 7 ? "#EF4444" : "#9CA3AF", fontWeight: dl <= 7 ? 700 : 400 }}>
                    {dl > 0 ? `D-${dl}` : "마감"}
                  </span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                    style={{ color: STATUS_COLORS[job.status], background: STATUS_COLORS[job.status] + "18" }}>
                    {job.status}
                  </span>
                </div>
              </div>
            </div>
          );
        })}

        {/* 스켈레톤 */}
        {isSearching && Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="rounded-2xl p-4 bg-white border border-slate-100">
            <div className="flex gap-3 mb-3">
              <div className="w-3.5 h-3.5 rounded bg-slate-200 animate-shimmer mt-1 shrink-0" />
              <div className="flex-1">
                <div className="h-3.5 bg-slate-200 rounded-full mb-2 w-1/2 animate-shimmer" />
                <div className="h-3 bg-slate-100 rounded-full w-1/3 animate-shimmer" />
              </div>
              <div className="w-12 h-12 bg-slate-100 rounded-xl animate-shimmer" />
            </div>
            <div className="flex gap-2">
              {[56, 48, 52].map((w, j) => (
                <div key={j} className="h-5 rounded-full bg-slate-100 animate-shimmer" style={{ width: w, animationDelay: `${j * 0.15}s` }} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
