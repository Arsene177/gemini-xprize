# AI Front Desk

An AI agent (Gemini) that answers customer questions, gives instant quotes, and books jobs
for local service businesses — built for the Build with Gemini XPRIZE hackathon.

Each business gets:
- A shareable link (`/b/[slug]`) where customers chat with the AI to get a quote and book.
- An admin page (`/admin/[slug]`) where the owner sees every lead/quote/booking the AI created.

The AI doesn't just answer questions — it decides, per message, whether to keep gathering info,
issue a quote, create a booking, or hand off to the human owner (see `src/lib/gemini.ts`). That
decision is what actually runs the front desk.

## Run it locally

1. Get a free Gemini API key (no billing account needed) at https://aistudio.google.com/apikey
2. Copy `.env.local.example` to `.env.local` and paste your key in:
   ```
   GEMINI_API_KEY=your-key-here
   ```
3. Install dependencies and start the dev server:
   ```bash
   npm install
   npm run dev
   ```
4. Open http://localhost:3000, click "Set up your business", fill in a business's services and
   pricing, then share the `/b/[slug]` link it gives you with a real customer.

Data is stored locally in `data/*.json` for now (`src/lib/store.ts`) — swap that module for
Firestore when moving to real Google Cloud deployment. `.env.local` and `data/` are gitignored.

## Before submitting to the hackathon

- [ ] Deploy to Google Cloud (Firebase App Hosting or Cloud Run) — required by the rules.
- [ ] Add real payment collection (Stripe) once a business owner is ready to pay monthly.
- [ ] Add basic auth to `/admin` before sharing widely — it's currently open by URL only.
- [ ] Swap `src/lib/store.ts` for Firestore so data survives redeploys.
