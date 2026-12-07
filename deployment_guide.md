# AdhikarAI Deployment Guide (Frontend on Vercel + Backend on Render)

This guide covers deploying **AdhikarAI** in a split architecture:
- **Backend API Service** on **Render** (`/api/health`, `/api/compile`, `/api/clarify`)
- **Frontend Web App** on **Vercel** (Next.js App Router UI)

---

## 1. Local Deployment (`./start.sh`)

Local environment variables are stored in `.env.local` (gitignored).

```bash
chmod +x start.sh
./start.sh
```

`start.sh` loads `.env.local`, installs dependencies if missing, runs `npm run build`, and starts the server on `http://localhost:3000`.

---

## 2. Deploy the Backend on Render

1. **Create a New Web Service** in the [Render Dashboard](https://dashboard.render.com/) connected to your GitHub repository.
2. **Configure Build & Start Settings**:
   - **Runtime**: `Node` (Node `>= 22.0.0`, matching `.nvmrc`)
   - **Build Command**: `npm ci && npm run build`
   - **Start Command**: `npm run start -- -H 0.0.0.0 -p $PORT`
   - **Health Check Path**: `/api/health`
3. **Set Environment Variables** in Render (`Environment` tab):
   - `GEMINI_API_KEY` = `<your-gemini-api-key>` (set in Render Secrets; never commit to git)
   - `GEMINI_MODEL` = `gemini-3.5-flash-lite`
   - `ALLOWED_ORIGINS` = `https://<your-vercel-domain>.vercel.app`
   - `RATE_LIMIT_MAX_REQUESTS` = `30`
   - `RATE_LIMIT_WINDOW_MS` = `60000`
   - `CACHE_TTL_MS` = `300000`
   - `CACHE_MAX_ENTRIES` = `256`
4. **Deploy & Verify Backend**:
   Once live (e.g., `https://adhikar-ai-api.onrender.com`), verify:
   ```bash
   curl -s https://adhikar-ai-api.onrender.com/api/health
   ```
   Expected JSON:
   ```json
   {"status":"ok","service":"adhikar-ai","model":"gemini-3.5-flash-lite","geminiConfigured":true}
   ```

---

## 3. Deploy the Frontend on Vercel

1. **Import Project** in the [Vercel Dashboard](https://vercel.com/new) from the same GitHub repository.
2. **Framework & Node Settings**:
   - **Framework Preset**: `Next.js`
   - **Node.js Version**: `22.x`
   - **Build Command**: `npm run build`
3. **Set Environment Variables** in Vercel (`Settings -> Environment Variables`):
   - `NEXT_PUBLIC_API_BASE_URL` = `https://adhikar-ai-api.onrender.com` *(your Render backend URL, no trailing slash)*
   - *(Optional fallback if also hosting SSR/API routes on Vercel)*: `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-3.5-flash-lite`
4. **Update Render `ALLOWED_ORIGINS`**:
   After Vercel assigns your production domain (e.g., `https://adhikar-ai.vercel.app`), confirm `ALLOWED_ORIGINS` on Render includes that exact origin (comma-separated if you also include preview URLs).
5. **Deploy & Verify End-to-End**:
   - Open `https://<your-vercel-domain>.vercel.app`.
   - Load a Synthetic Demo scenario and click **Compile Statutory Action Plan**.
   - Open the browser DevTools Network tab to confirm `POST https://adhikar-ai-api.onrender.com/api/compile` returns HTTP `200` and `POST /api/clarify` returns grounded answers.

---

## 4. Security & Production Checklist

- Never commit `.env.local` or API keys to GitHub (`npm run security:check` enforces this).
- Keep `ALLOWED_ORIGINS` restricted to your Vercel production/preview origins so Render rejects unauthorized cross-origin requests with HTTP `403`.
- Monitor Render `/api/health` and logs (`redacting-logger.ts` automatically redacts PII and API keys).
