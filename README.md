# SRM BFHL - Full Stack Engineering Challenge

This project hosts both pieces on Vercel:
- API endpoint: `POST /bfhl`
- Frontend: `/` (single-page UI in `public/index.html`)

## Live URLs
- API: `<your-vercel-url>/bfhl`
- Frontend: `<your-vercel-url>/`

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
curl -X POST https://your-project.vercel.app/bfhl \
  -H "Content-Type: application/json" \
  -d '{"data":["A->B","A->C","B->D","C->E","E->F","X->Y","Y->Z","Z->X","P->Q","Q->R","G->H","G->H","G->I","hello","1->2","A->"]}'
```

## Notes
- CORS is enabled on the API route.
- Duplicate edges are reported once after the first occurrence.
- Multi-parent edges for a child keep first parent and silently discard later ones.
