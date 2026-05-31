# Job Radar Vercel Deployment

Netlify site was paused because it reached usage limits. This project is a Next.js app with server-side crawling, so Vercel is the recommended deployment target.

## 1. Push To GitHub

```bash
git init
git add .
git commit -m "Prepare Job Radar for Vercel"
git branch -M main
git remote add origin https://github.com/YOUR_ID/job-radar.git
git push -u origin main
```

## 2. Import In Vercel

1. Open https://vercel.com/new
2. Import the GitHub repository
3. Framework preset: Next.js
4. Build command: `next build`
5. Output directory: leave empty

## 3. Add Environment Variables

Required:

```bash
GEMINI_API_KEY=your_google_ai_studio_key
```

The project already includes `vercel.json` for the crawling and AI API routes.

## 4. Deploy

Click Deploy. After deployment, open the Vercel URL and search a keyword such as `브랜드 매니저`.

## Notes

- `/api/search` uses server-side Chromium through `@sparticuz/chromium`.
- `/api/analyze` uses Gemini.
- If crawling returns no results, the target job boards may have changed their page structure or blocked automated access.
