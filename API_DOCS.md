# AdhikarAI API Documentation

Formal OpenAPI 3.1 schema: [docs/openapi.yaml](docs/openapi.yaml)

## Endpoints

### 1. `GET /api/health`
Returns service readiness, active Gemini model, and whether `GEMINI_API_KEY` is configured (`Cache-Control: no-store`).

```bash
curl -s http://localhost:3000/api/health
```

### 2. `POST /api/compile`
Sanitizes citizen input, validates attachment magic bytes, runs Gemini 3.5 Flash-Lite extraction (or deterministic fallback), verifies Federal Register / Nager.Date / US Census records concurrently, and compiles an auditable action plan.

```bash
curl -s -X POST http://localhost:3000/api/compile \
  -H "Content-Type: application/json" \
  -H "Origin: http://localhost:3000" \
  -d '{
    "citizenText": "Department of Human Services Notice of SNAP Termination dated 2026-05-01. Cite 7 C.F.R. § 273.15. Appeal within 10 business days.",
    "locationContext": "Austin, TX",
    "attachments": []
  }'
```

### 3. `POST /api/clarify`
Answers citizen follow-up questions strictly grounded in an already compiled `CompiledAdhikarPlan`.

```bash
curl -s -X POST http://localhost:3000/api/clarify \
  -H "Content-Type: application/json" \
  -H "Origin: http://localhost:3000" \
  -d '{
    "plan": { "...": "CompiledAdhikarPlan" },
    "question": "What if I miss the deadline?",
    "history": []
  }'
```

## Rate Limiting & Headers
- Sliding-window limiter defaults to `30` requests per `60000 ms` (`RATE_LIMIT_MAX_REQUESTS` / `RATE_LIMIT_WINDOW_MS`).
- Exceeding the limit returns HTTP `429` with `Retry-After` (seconds until window reset), alongside standard `X-RateLimit-Remaining` tracking semantics in deployment proxies.

## Deterministic Fallback Behavior
When `GEMINI_API_KEY` is omitted or an upstream Gemini call fails, `POST /api/compile` and `POST /api/clarify` transparently fall back to deterministic domain rules (`DETERMINISTIC_FALLBACK`) with zero downtime.
