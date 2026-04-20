# Main Character Check

> Are you the main character today? Find out.

A Gen Z-focused web app where users describe their day and receive a brutally honest Main Character Score, verdict, roast, and upgrade suggestions — powered by GPT-4o.

---

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Set up your environment

```bash
cp .env.example .env.local
```

Open `.env.local` and add your OpenAI key:

```
OPENAI_API_KEY=sk-your-key-here
```

### 3. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Project Structure

```
main-character-check/
├── app/
│   ├── layout.tsx          # Root layout + metadata
│   ├── page.tsx            # Main app (all 3 screens)
│   ├── globals.css         # Global styles + animations
│   └── api/
│       └── check/
│           └── route.ts    # OpenAI API call (server-side)
├── components/
│   ├── ScoreRing.tsx       # Animated score circle
│   ├── LoadingSpinner.tsx  # Dual-ring loader
│   └── ShareModal.tsx      # Share card + PNG export
├── lib/
│   ├── parseResponse.ts    # AI output parser
│   ├── rateLimit.ts        # 3/day IP rate limiter
│   └── prompt.ts           # System prompt
├── .env.example
└── README.md
```

---

## Deploy to Vercel

```bash
# Option A: Vercel CLI
npx vercel

# Option B: Push to GitHub, import repo at vercel.com
```

Then in Vercel dashboard → **Settings → Environment Variables**, add:

```
OPENAI_API_KEY = sk-your-key-here
```

Redeploy. Done.

---

## Rate Limiting

By default, the app uses an **in-memory rate limiter** (3 checks per IP per 24h). This resets on server restart and won't work across multiple serverless instances.

**For production**, swap to Upstash Redis:

```bash
npm install @upstash/ratelimit @upstash/redis
```

Create a free Redis database at [upstash.com](https://upstash.com), then replace `lib/rateLimit.ts` with:

```typescript
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(3, "24 h"),
});

export async function checkRateLimit(ip: string) {
  const { success, remaining } = await ratelimit.limit(ip);
  return { allowed: success, remaining };
}
```

Add to `.env.local`:
```
UPSTASH_REDIS_REST_URL=...
UPSTASH_REDIS_REST_TOKEN=...
```

---

## Monetisation (Prep)

Free tier (3 checks/day) is already wired. To add paid:

1. Add Stripe Checkout
2. Store subscription status in a DB (e.g. Planetscale / Supabase)
3. In `route.ts`, skip the rate limit check for paid users
4. Add a `brutal_mode` flag to the system prompt for paid "Brutal Mode"

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `OPENAI_API_KEY` | ✅ | Your OpenAI secret key |
| `UPSTASH_REDIS_REST_URL` | Optional | For persistent rate limiting |
| `UPSTASH_REDIS_REST_TOKEN` | Optional | For persistent rate limiting |
