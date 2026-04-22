import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";
import { DayEntry } from "@/lib/types";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });


const ARCHETYPES = [
  "The Distracted Dreamer", "The Silent Builder", "The Almost There",
  "The Escapist", "The Drifter", "The Reluctant Protagonist",
  "The Overthinker", "The Slow Burner", "The Scattered Visionary",
  "The Comfortable Settler",
];

function buildPrompt(mode: "normal" | "brutal", previousEntry?: DayEntry) {
  const tone = mode === "brutal"
    ? "Brutally, unflinchingly honest. Zero softening. Maximum directness."
    : "Brutally honest but insightful friend. Sharp, witty, slightly savage, not toxic.";

  const memoryBlock = previousEntry
    ? `Context: Yesterday this person scored ${previousEntry.score}/100 as "${previousEntry.archetype}". Their roast was: "${previousEntry.roast}". Factor in whether they've improved or declined.`
    : "";

  return `${tone} Gen Z relatable, emotionally intelligent, direct and punchy. ${memoryBlock}

You MUST output STRICTLY in this exact format:
Score: [NUMBER]/100
Archetype: [most accurate from: The Distracted Dreamer, The Silent Builder, The Almost There, The Escapist, The Drifter, The Reluctant Protagonist, The Overthinker, The Slow Burner, The Scattered Visionary, The Comfortable Settler]
Verdict: [max 5 words]
Roast: [1-2 lines, ONE line, personal not generic${mode === "brutal" ? ", zero mercy" : ""}]
Why:
- [specific behavioral observation 1 — reference trade-offs, contrasts]
- [specific behavioral observation 2 — busy vs meaningful, action vs avoidance]
- [specific behavioral observation 3 — use a short metaphor occasionally]

Missions:
- [MISSION 1: specific action + time-bound, e.g. "Write 3 bullet points on X before 10pm tonight"]
- [MISSION 2: specific action + slight discomfort, e.g. "Send that message you've been avoiding — do it in the next 30 mins"]
- [MISSION 3: specific action + immediate, e.g. "Close all tabs and work on one thing for 25 minutes right now"]

Rules for missions:

- Each must be completable TODAY
- Each must have a time element (before X, in next Y minutes, right now)
- Must feel slightly uncomfortable but doable
- No vague advice like "be more productive" — only concrete actions
- Reference something specific from their day description`;

}

// Simple in-memory rate limiter (3/day per IP)
const store = new Map<string, { count: number; resetAt: number }>();
const FREE_LIMIT = 3;

function checkRateLimit(ip: string) {
  const now = Date.now();
  const record = store.get(ip);
  if (!record || now > record.resetAt) {
    store.set(ip, { count: 1, resetAt: now + 86_400_000 });
    return { allowed: true, remaining: FREE_LIMIT - 1 };
  }
  if (record.count >= FREE_LIMIT) return { allowed: false, remaining: 0 };
  record.count++;
  return { allowed: true, remaining: FREE_LIMIT - record.count };
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anonymous";
    const { allowed, remaining } = checkRateLimit(ip);

    if (!allowed) {
      return NextResponse.json(
        { error: "LIMIT_REACHED" },
        { status: 429 }
      );
    }

    const body = await req.json();
    const description: string = (body.description ?? "").trim();
    const mode: "normal" | "brutal" = body.mode === "brutal" ? "brutal" : "normal";
    const patternContext: string = body.patternContext ?? "";
    const previousEntry: DayEntry | undefined = body.previousEntry;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      max_tokens: 550,   // increased for Why section
      temperature: mode === "brutal" ? 0.95 : 0.85,
      messages: [
          {
            role: "system",
            content: buildPrompt(mode) + patternContext   // ← append patterns
          },
          { role: "user", content: `Here's my day: ${description}` },
        ],
    });

    const result = completion.choices[0]?.message?.content?.trim() ?? "";
    return NextResponse.json({ result, remaining });

  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error." }, { status: 500 });
  }
}