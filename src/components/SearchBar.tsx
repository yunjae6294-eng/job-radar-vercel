"use client";
import { useState } from "react";

const KW_COLORS = ["#4F6EF7","#F472B6","#10B981","#F59E0B","#8B5CF6","#0EA5E9"];

interface Props {
  keywords: string[];
  searchingKws: string[];
  onSearch: (kw?: string) => void;
  onStop: () => void;
}

export default function SearchBar({ keywords, searchingKws, onSearch, onStop }: Props) {
  const [input, setInput] = useState("");
  const isSearching = searchingKws.length > 0;

  return (
    <div className="flex gap-2 px-6 py-3 bg-white border-b border-slate-200 shadow-sm items-center flex-wrap">
      <div className="relative flex-1 min-w-48">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && !isSearching && onSearch(input || undefined)}
          placeholder="직접 키워드 입력 후 Enter"
          className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-sm outline-none focus:border-blue-400 transition-colors"
        />
      </div>

      <div className="flex gap-1.5 flex-wrap">
        {keywords.map((k, i) => {
          const col = KW_COLORS[i % KW_COLORS.length];
          const active = searchingKws.includes(k);
          return (
            <button key={k} onClick={() => !isSearching && onSearch(k)} disabled={isSearching}
              className="px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all border"
              style={{ background: active ? col : col + "15", color: active ? "#fff" : col, borderColor: col + "44" }}>
              {active && <span className="animate-spin text-xs">⟳</span>}
              {k}
            </button>
          );
        })}
      </div>

      {!isSearching
        ? <button onClick={() => onSearch(input || undefined)}
            className="px-5 py-2 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-blue-500 to-violet-500 shadow-md hover:shadow-lg transition-all flex items-center gap-2 shrink-0">
            🚀 전체 검색
          </button>
        : <button onClick={onStop}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-red-500 bg-red-50 border border-red-200 shrink-0">
            ⏹ 중단
          </button>
      }
    </div>
  );
}
