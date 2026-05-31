"use client";

const PLATFORMS = ["전체", "사람인", "잡코리아", "원티드", "링크드인"];
const STATUSES  = ["전체", "미검토", "관심", "지원예정", "지원완료", "서류통과", "불합격"];
const KW_COLORS = ["#4F6EF7","#F472B6","#10B981","#F59E0B","#8B5CF6","#0EA5E9"];
const STATUS_COLORS: Record<string, string> = {
  "미검토":"#9CA3AF","관심":"#F59E0B","지원예정":"#8B5CF6",
  "지원완료":"#3B82F6","서류통과":"#10B981","불합격":"#EF4444",
};

interface Props {
  keywords: string[];
  setKeywords: (k: string[]) => void;
  activeKeyword: string;
  setActiveKeyword: (k: string) => void;
  activePlatform: string;
  setActivePlatform: (p: string) => void;
  activeStatus: string;
  setActiveStatus: (s: string) => void;
  stats: { total: number; new: number; interested: number; applied: number };
  searchingKws: string[];
}

export default function Sidebar({ keywords, activeKeyword, setActiveKeyword, activePlatform, setActivePlatform, activeStatus, setActiveStatus, stats, searchingKws }: Props) {
  return (
    <aside className="w-56 bg-white border-r border-slate-200 flex flex-col overflow-y-auto shrink-0 shadow-sm">
      {/* 로고 */}
      <div className="px-5 py-5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center text-white text-sm">🚀</div>
          <div>
            <div className="text-[10px] tracking-widest text-blue-500 uppercase font-semibold">Job Radar</div>
            <div className="text-sm font-bold text-slate-800">이윤재님의 이직</div>
          </div>
        </div>
      </div>

      {/* 통계 */}
      <div className="p-4 border-b border-slate-100 grid grid-cols-2 gap-2">
        {[
          { label:"전체",   value: stats.total,      bg:"bg-blue-50",   text:"text-blue-600"  },
          { label:"신규",   value: stats.new,        bg:"bg-violet-50", text:"text-violet-600"},
          { label:"관심",   value: stats.interested, bg:"bg-amber-50",  text:"text-amber-600" },
          { label:"지원",   value: stats.applied,    bg:"bg-emerald-50",text:"text-emerald-600"},
        ].map(s => (
          <div key={s.label} className={`${s.bg} rounded-xl p-2.5`}>
            <div className={`text-xl font-bold ${s.text}`}>{s.value}</div>
            <div className="text-xs text-slate-500">{s.label}</div>
          </div>
        ))}
      </div>

      {/* 키워드 */}
      <SideSection title="직무 키워드">
        {["전체", ...keywords].map((k, i) => {
          const col = i === 0 ? "#4F6EF7" : KW_COLORS[(i - 1) % KW_COLORS.length];
          const active = activeKeyword === k;
          return (
            <button key={k} onClick={() => setActiveKeyword(k)}
              className="w-full text-left px-3 py-1.5 rounded-lg text-sm flex items-center gap-2 transition-all"
              style={{ background: active ? col + "18" : "transparent", color: active ? col : "#6B7280", fontWeight: active ? 600 : 400 }}>
              {i > 0 && <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: col, opacity: active ? 1 : 0.4 }} />}
              {k}
              {searchingKws.includes(k) && <span className="ml-auto animate-spin text-xs">⟳</span>}
            </button>
          );
        })}
      </SideSection>

      {/* 플랫폼 */}
      <SideSection title="플랫폼">
        {PLATFORMS.map(p => (
          <button key={p} onClick={() => setActivePlatform(p)}
            className="w-full text-left px-3 py-1.5 rounded-lg text-sm transition-all"
            style={{ background: activePlatform === p ? "#EEF2FF" : "transparent", color: activePlatform === p ? "#4F6EF7" : "#6B7280", fontWeight: activePlatform === p ? 600 : 400 }}>
            {p}
          </button>
        ))}
      </SideSection>

      {/* 상태 */}
      <SideSection title="진행 상태">
        {STATUSES.map(s => {
          const col = s === "전체" ? "#4F6EF7" : STATUS_COLORS[s];
          const active = activeStatus === s;
          return (
            <button key={s} onClick={() => setActiveStatus(s)}
              className="w-full text-left px-3 py-1.5 rounded-lg text-sm flex items-center gap-2 transition-all"
              style={{ background: active ? col + "18" : "transparent", color: active ? col : "#6B7280", fontWeight: active ? 600 : 400 }}>
              {s !== "전체" && <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: col, opacity: active ? 1 : 0.5 }} />}
              {s}
            </button>
          );
        })}
      </SideSection>
    </aside>
  );
}

function SideSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="px-3 py-3 border-b border-slate-100">
      <div className="text-[10px] tracking-widest text-slate-400 uppercase font-semibold px-2 mb-2">{title}</div>
      {children}
    </div>
  );
}
