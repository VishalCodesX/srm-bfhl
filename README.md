# SRM BFHL - Full Stack Engineering Challenge

This project hosts both pieces on Vercel:
- API endpoint: `POST /bfhl`
- Frontend: `/` (single-page UI in `public/index.html`)

## Live URLs
- API: `https://srm-bfhl-alpha.vercel.app/bfhl`
- Frontend: `https://srm-bfhl-alpha.vercel.app/`

## Local Development

```bash
npm install
npm run dev
```

By default, Vercel dev runs on `http://localhost:3000`.

## Deployment (Vercel)

1. Push this repo to public GitHub.
2. Import the repo in Vercel.
3. Keep defaults (Node.js project).
4. Deploy.

`vercel.json` rewrites are configured so:
- `/bfhl` maps to serverless function `api/bfhl.js`
- `/` serves `public/index.html`

## API Contract

### Endpoint
- `POST /bfhl`
- `Content-Type: application/json`

### Request Body

```json
{
  "data": ["A->B", "A->C", "B->D"]
}
```

### Response Fields
- `user_id`
- `email_id`
- `college_roll_number`
- `hierarchies`
- `invalid_entries`
- `duplicate_edges`
- `summary`

## cURL Example

```bash
curl -X POST https://srm-bfhl-alpha.vercel.app/bfhl \
  -H "Content-Type: application/json" \
  -d '{"data":["A->B","A->C","B->D","C->E","E->F","X->Y","Y->Z","Z->X","P->Q","Q->R","G->H","G->H","G->I","hello","1->2","A->"]}'
```

## Verification Checklist (24 Apr 2026)

All challenge-critical backend requirements were verified against the live deployment.

### 1) API responds to `POST /bfhl`
- Verified with `curl -X POST https://srm-bfhl-alpha.vercel.app/bfhl ...`
- Result: `HTTP/2 200`
- Response includes required fields: `user_id`, `email_id`, `college_roll_number`, `hierarchies`, `invalid_entries`, `duplicate_edges`, `summary`

### 2) CORS is enabled for cross-origin evaluator calls
- Verified using preflight request:

```bash
curl -i -X OPTIONS 'https://srm-bfhl-alpha.vercel.app/bfhl' \
  -H 'Origin: https://example.com' \
  -H 'Access-Control-Request-Method: POST' \
  -H 'Access-Control-Request-Headers: Content-Type'
```

- Result: `HTTP/2 200`
- Headers present:
  - `Access-Control-Allow-Origin: *`
  - `Access-Control-Allow-Methods: POST,OPTIONS`
  - `Access-Control-Allow-Headers: Content-Type`

### 3) Route accepts `POST` with `Content-Type: application/json`
- Verified with JSON body and header `Content-Type: application/json`
- Result: `HTTP/2 200`

### 4) Under 3 seconds for up to 50 nodes
- Tested with a 50-entry payload for 5 runs.
- Results:
  - `run=1 status=200 total=0.347529s`
  - `run=2 status=200 total=0.311899s`
  - `run=3 status=200 total=0.309104s`
  - `run=4 status=200 total=0.317462s`
  - `run=5 status=200 total=0.312500s`
- Conclusion: pass (all runs well below 3 seconds).

### 5) Response is not hardcoded
- Verified by sending multiple different payloads and observing different computed outputs.
- Example checks used:
  - Payload A: `{"data":["A->B","A->C","B->D"]}`
  - Payload B: `{"data":["M->N","N->O","O->M","P->Q","P->Q","hello","Q->R"]}`
- Result: output changes correctly with input (tree/cycle/invalid/duplicate behavior differs per payload).

## Notes
- CORS is enabled on the API route.
- Duplicate edges are reported once after the first occurrence.
- Multi-parent edges for a child keep first parent and silently discard later ones.
