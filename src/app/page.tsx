"use client";
import { useState, useRef, useCallback } from "react";
import type { Job, JobStatus } from "@/lib/types";
import Sidebar from "@/components/Sidebar";
import SearchBar from "@/components/SearchBar";
import JobList from "@/components/JobList";
import DetailPanel from "@/components/DetailPanel";

const DEFAULT_KEYWORDS = ["브랜드 매니저", "마케팅 팀장", "해외영업", "제품 기획"];

export default function Home() {
  const [jobs, setJobs]               = useState<Job[]>([]);
  const [keywords, setKeywords]       = useState(DEFAULT_KEYWORDS);
  const [activeKeyword, setActiveKeyword]   = useState("전체");
  const [activePlatform, setActivePlatform] = useState("전체");
  const [activeStatus, setActiveStatus]     = useState("전체");
  const [sortBy, setSortBy]           = useState<"fit" | "deadline">("fit");
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [searchingKws, setSearchingKws] = useState<string[]>([]);
  const [logs, setLogs]               = useState<string[]>([]);
  const [checkedIds, setCheckedIds]   = useState<string[]>([]);
  const [showOnlyNew, setShowOnlyNew] = useState(false);

  // AbortController로 진행 중인 fetch 전체 취소 가능
  const abortCtrlRef = useRef<AbortController | null>(null);

  // ── 단일 키워드 실시간 수집 ────────────────────────────────
  const streamKeyword = useCallback(async (kw: string, signal: AbortSignal) => {
    const addLog = (msg: string) => setLogs(p => [...p.slice(-20), msg]); // 최대 20줄 유지

    try {
      const res = await fetch(
        `/api/search?keyword=${encodeURIComponent(kw)}`,
        { signal }
      );
      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);

      const reader  = res.body.getReader();
      const decoder = new TextDecoder();
      let   buffer  = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        // SSE는 "\n\n" 단위로 메시지 구분
        const parts = buffer.split("\n\n");
        buffer = parts.pop() ?? ""; // 마지막 미완성 청크는 버퍼에 보관

        for (const part of parts) {
          const line = part.trim();
          if (!line.startsWith("data:")) continue;

          try {
            const data = JSON.parse(line.slice(5).trim());

            if (data.type === "status") {
              addLog(data.message);
            }

            if (data.type === "jobs") {
              // 공고 도착 즉시 상태에 추가 → 리스트 실시간 업데이트
              setJobs(prev => {
                const existingUrls = new Set(prev.map(j => j.jobUrl));
                const incoming     = (data.jobs as Job[]).filter(
                  j => j.jobUrl === "#" || !existingUrls.has(j.jobUrl)
                );
                if (!incoming.length) return prev;
                return [...incoming, ...prev];
              });
            }

            if (data.type === "done") {
              break;
            }
          } catch { /* JSON 파싱 실패 무시 */ }
        }
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setLogs(p => [...p, `❌ "${kw}" 오류`]);
      }
    } finally {
      setSearchingKws(p => p.filter(k => k !== kw));
    }
  }, []);

  // ── 전체 검색 — 키워드별 병렬 실행 ────────────────────────
  const handleSearch = useCallback((kwOverride?: string) => {
    // 이전 검색 취소
    abortCtrlRef.current?.abort();
    const ctrl = new AbortController();
    abortCtrlRef.current = ctrl;

    const kwList = kwOverride ? [kwOverride] : keywords;
    setSearchingKws(kwList);
    setLogs([]);

    // 각 키워드 병렬 스트리밍 — 끝나는 순서대로 리스트에 추가됨
    kwList.forEach(kw => streamKeyword(kw, ctrl.signal));
  }, [keywords, streamKeyword]);

  const handleStop = useCallback(() => {
    abortCtrlRef.current?.abort();
    setSearchingKws([]);
    setLogs(p => [...p, "⏹ 검색 중단됨"]);
  }, []);

  // ── 필터링 ─────────────────────────────────────────────────
  const filtered = jobs
    .filter(j => activeKeyword  === "전체" || j.keyword  === activeKeyword)
    .filter(j => activePlatform === "전체" || j.platform === activePlatform)
    .filter(j => activeStatus   === "전체" || j.status   === activeStatus)
    .filter(j => !showOnlyNew || j.isNew)
    .sort((a, b) =>
      sortBy === "fit"
        ? b.fit - a.fit
        : new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
    );

  // ── 상태 변경 ───────────────────────────────────────────────
  const updateStatus = (id: string, status: JobStatus) => {
    setJobs(p => p.map(j => j.id === id ? { ...j, status } : j));
    if (selectedJob?.id === id) setSelectedJob(p => p ? { ...p, status } : p);
  };

  const saveMemo = (id: string, memo: string) => {
    setJobs(p => p.map(j => j.id === id ? { ...j, memo } : j));
    if (selectedJob?.id === id) setSelectedJob(p => p ? { ...p, memo } : p);
  };

  const bulkUpdate = (status: JobStatus) => {
    setJobs(p => p.map(j => checkedIds.includes(j.id) ? { ...j, status } : j));
    if (selectedJob && checkedIds.includes(selectedJob.id))
      setSelectedJob(p => p ? { ...p, status } : p);
    setCheckedIds([]);
  };

  const toggleCheck = (id: string) =>
    setCheckedIds(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);

  const toggleAll = () =>
    setCheckedIds(
      filtered.every(j => checkedIds.includes(j.id)) ? [] : filtered.map(j => j.id)
    );

  const stats = {
    total:      jobs.length,
    new:        jobs.filter(j => j.isNew).length,
    interested: jobs.filter(j => j.status === "관심" || j.status === "지원예정").length,
    applied:    jobs.filter(j => j.status === "지원완료" || j.status === "서류통과").length,
  };

  const isSearching = searchingKws.length > 0;

  return (
    <div className="flex h-screen bg-slate-50 text-slate-800 font-sans overflow-hidden">
      <Sidebar
        keywords={keywords}
        setKeywords={setKeywords}
        activeKeyword={activeKeyword}
        setActiveKeyword={setActiveKeyword}
        activePlatform={activePlatform}
        setActivePlatform={setActivePlatform}
        activeStatus={activeStatus}
        setActiveStatus={setActiveStatus}
        stats={stats}
        searchingKws={searchingKws}
      />

      <div className="flex flex-col flex-1 overflow-hidden">
        <SearchBar
          keywords={keywords}
          searchingKws={searchingKws}
          onSearch={handleSearch}
          onStop={handleStop}
        />

        {/* 실시간 수집 로그 */}
        {logs.length > 0 && (
          <div className="px-6 py-2 bg-blue-50 border-b border-blue-100 text-xs text-blue-700
                          font-medium leading-relaxed max-h-14 overflow-hidden flex flex-col-reverse">
            <div>{logs[logs.length - 1]}</div>
          </div>
        )}

        <div className="flex flex-1 overflow-hidden">
          <JobList
            jobs={filtered}
            allJobs={jobs}
            selectedJob={selectedJob}
            checkedIds={checkedIds}
            showOnlyNew={showOnlyNew}
            sortBy={sortBy}
            isSearching={isSearching}
            onSelect={setSelectedJob}
            onToggleCheck={toggleCheck}
            onToggleAll={toggleAll}
            onBulkUpdate={bulkUpdate}
            onShowOnlyNew={setShowOnlyNew}
            onSortBy={v => setSortBy(v as "fit" | "deadline")}
            onSearch={handleSearch}
            keywords={keywords}
          />

          {selectedJob && (
            <DetailPanel
              job={selectedJob}
              onStatusChange={updateStatus}
              onSaveMemo={saveMemo}
            />
          )}
        </div>
      </div>
    </div>
  );
}
