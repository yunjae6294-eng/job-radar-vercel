# 🚀 Job Radar — 이직 레이더

AI 기반 채용공고 자동 수집 · 분석 · 트래킹

---

## ⚡ 5분 배포 가이드 (Vercel)

### 1단계 — GitHub에 올리기
```bash
git init
git add .
git commit -m "init: job-radar MVP"
gh repo create job-radar --private --push
```

### 2단계 — Vercel 연결
1. https://vercel.com/new 접속
2. GitHub 저장소 선택 → Import
3. **Environment Variables** 탭에서 추가:
   - `GEMINI_API_KEY` = Google AI Studio에서 발급한 키
4. Deploy 클릭

### 3단계 — 완료 🎉
`https://job-radar-xxx.vercel.app` 에서 바로 접속 가능

---

## 💻 로컬 실행

```bash
# 의존성 설치
npm install

# 로컬 전용: Playwright 브라우저 설치
npx playwright install chromium

# 환경변수
cp .env.local.example .env.local
# GEMINI_API_KEY 입력

# 실행
npm run dev
# → http://localhost:3000
```

> **로컬 vs Vercel 차이**
> - 로컬: 시스템 Chromium 사용
> - Vercel: `@sparticuz/chromium` 자동 사용 (`VERCEL=1` 감지)
> - 로컬에서 Chromium 경로가 자동 감지되지 않으면 `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`를 지정하세요.

---

## 🗂 프로젝트 구조

```
src/
├── app/
│   ├── page.tsx                   # 메인 페이지
│   ├── layout.tsx
│   └── api/
│       ├── search/route.ts        # SSE 크롤링 API (Playwright)
│       └── analyze/route.ts       # AI 적합도 분석 API
├── components/
│   ├── Sidebar.tsx
│   ├── SearchBar.tsx
│   ├── JobList.tsx
│   └── DetailPanel.tsx
└── lib/
    ├── types.ts
    ├── crawler.ts                 # Playwright 크롤러 (Vercel 대응)
    └── ai.ts                      # Claude API
```

---

## 🗺 로드맵

| 버전 | 내용 |
|------|------|
| **v0.1 (지금)** | MVP — 로그인 없이 혼자 사용 |
| v0.2 | Supabase 연동 — 공고 저장 영구 보존 |
| v0.3 | Google 로그인 — 베타 유저 초대 |
| v1.0 | 토스페이먼츠 구독 — Pro 플랜 오픈 |

---

## 💰 예상 비용 (월)

| 항목 | 비용 |
|------|------|
| Vercel Hobby | 무료 |
| Anthropic API (1,000건 분석) | ~$5 |
| Supabase Free | 무료 |
| **합계** | **~₩7,000/월** |
