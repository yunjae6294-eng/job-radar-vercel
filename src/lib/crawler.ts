import chromium from "@sparticuz/chromium";
import { chromium as playwrightChromium } from "playwright-core";
import type { Job } from "./types";

// Vercel 서버리스 환경 감지
const IS_VERCEL = process.env.VERCEL === "1";

async function getBrowser() {
  if (IS_VERCEL) {
    // Vercel: 서버리스 Chromium 사용
    const executablePath = await chromium.executablePath();
    return playwrightChromium.launch({
      args: chromium.args,
      executablePath,
      headless: chromium.headless,
    });
  }

  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  return playwrightChromium.launch({
    executablePath,
    headless: true,
  });
}

// ── 원티드 크롤러 ──────────────────────────────────────────
export async function crawlWanted(keyword: string): Promise<Partial<Job>[]> {
  const browser = await getBrowser();
  const page = await browser.newPage();
  const jobs: Partial<Job>[] = [];

  try {
    await page.setExtraHTTPHeaders({ "Accept-Language": "ko-KR,ko;q=0.9" });
    const url = `https://www.wanted.co.kr/search?query=${encodeURIComponent(keyword)}&tab=job`;
    await page.goto(url, { waitUntil: "networkidle", timeout: 25000 });
    await page.waitForSelector('[class*="JobCard"]', { timeout: 8000 }).catch(() => {});

    // 원티드 카드 셀렉터 (2024 기준)
    const cards = await page.$$('li[class*="JobCard_container"]');

    for (const card of cards.slice(0, 5)) {
      try {
        const title    = await card.$eval('[class*="JobCard_title"]',    el => el.textContent?.trim() ?? "");
        const company  = await card.$eval('[class*="JobCard_company"]',  el => el.textContent?.trim() ?? "");
        const href     = await card.$eval("a",                           el => el.getAttribute("href") ?? "");
        const reward   = await card.$eval('[class*="JobCard_reward"]',   el => el.textContent?.trim() ?? "협의").catch(() => "협의");
        const jobUrl   = href.startsWith("http") ? href : `https://www.wanted.co.kr${href}`;
        if (title && company) jobs.push({ title, company, platform: "원티드", salary: reward, jobUrl, keyword });
      } catch { /* 개별 카드 실패 무시 */ }
    }
  } finally {
    await browser.close();
  }
  return jobs;
}

// ── 사람인 크롤러 ──────────────────────────────────────────
export async function crawlSaramin(keyword: string): Promise<Partial<Job>[]> {
  const browser = await getBrowser();
  const page = await browser.newPage();
  const jobs: Partial<Job>[] = [];

  try {
    await page.setExtraHTTPHeaders({ "Accept-Language": "ko-KR,ko;q=0.9" });
    const url = `https://www.saramin.co.kr/zf_user/search/recruit?searchword=${encodeURIComponent(keyword)}&recruitPage=1&recruitSort=relation&recruitPageCount=5`;
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 25000 });

    const cards = await page.$$(".item_recruit");
    for (const card of cards.slice(0, 5)) {
      try {
        const title    = await card.$eval(".job_tit a",       el => el.textContent?.trim() ?? "");
        const company  = await card.$eval(".corp_name a",     el => el.textContent?.trim() ?? "");
        const href     = await card.$eval(".job_tit a",       el => el.getAttribute("href") ?? "");
        const location = await card.$eval(".job_condition span", el => el.textContent?.trim() ?? "서울").catch(() => "서울");
        const deadline = await card.$eval(".job_date .date",  el => el.textContent?.trim() ?? "").catch(() => "");
        const jobUrl   = href.startsWith("http") ? href : `https://www.saramin.co.kr${href}`;
        if (title && company) jobs.push({ title, company, platform: "사람인", location, deadline, jobUrl, keyword });
      } catch { /* 무시 */ }
    }
  } finally {
    await browser.close();
  }
  return jobs;
}

// ── 잡코리아 크롤러 ────────────────────────────────────────
export async function crawlJobkorea(keyword: string): Promise<Partial<Job>[]> {
  const browser = await getBrowser();
  const page = await browser.newPage();
  const jobs: Partial<Job>[] = [];

  try {
    await page.setExtraHTTPHeaders({ "Accept-Language": "ko-KR,ko;q=0.9" });
    const url = `https://www.jobkorea.co.kr/Search/?stext=${encodeURIComponent(keyword)}&tabType=recruit&Page_No=1`;
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 25000 });

    const cards = await page.$$(".list-post .post-list-corp");
    for (const card of cards.slice(0, 5)) {
      try {
        const title   = await card.$eval(".title", el => el.textContent?.trim() ?? "");
        const company = await card.$eval(".name",  el => el.textContent?.trim() ?? "");
        const href    = await card.$eval("a",      el => el.getAttribute("href") ?? "");
        const jobUrl  = href.startsWith("http") ? href : `https://www.jobkorea.co.kr${href}`;
        if (title && company) jobs.push({ title, company, platform: "잡코리아", jobUrl, keyword });
      } catch { /* 무시 */ }
    }
  } finally {
    await browser.close();
  }
  return jobs;
}
