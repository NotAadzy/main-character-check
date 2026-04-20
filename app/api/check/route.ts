import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rateLimit";
import { SYSTEM_PROMPT } from "@/lib/prompt";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    // --- Rate limiting ---
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      req.headers.get("x-real-ip") ??
      "anonymous";

    const { allowed, remaining } = checkRateLimit(ip);

    if (!allowed) {
      return NextResponse.json(
        { error: "You've used your 3 free checks today. Come back tomorrow." },
        { status: 429 }
      );
    }

    // --- Validate input ---
    const body = await req.json();
    const description: string = (body.description ?? "").trim();

    if (!description) {
      return NextResponse.json({ error: "No description provided." }, { status: 400 });
    }

    if (description.length > 600) {
      return NextResponse.json({ error: "Description too long (max 600 chars)." }, { status: 400 });
    }

    // --- Call OpenAI ---
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      max_tokens: 400,
      temperature: 0.85,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: `Here's my day: ${description}` },
      ],
    });

    const result = completion.choices[0]?.message?.content?.trim() ?? "";

    return NextResponse.json({ result, remaining }, { status: 200 });

  } catch (err: unknown) {
    console.error("[/api/check] error:", err);

    // Surface OpenAI-specific errors cleanly
    if (typeof err === "object" && err !== null && "status" in err) {
      const e = err as { status: number; message?: string };
      if (e.status === 429) {
        return NextResponse.json(
          { error: "Service is busy right now. Try again in a moment." },
          { status: 429 }
        );
      }
      if (e.status === 401) {
        return NextResponse.json(
          { error: "API configuration error. Contact support." },
          { status: 500 }
        );
      }
    }

    return NextResponse.json(
      { error: "Something went wrong on our end. Try again." },
      { status: 500 }
    );
  }
}
