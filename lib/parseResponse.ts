export interface CheckResult {
  score: number;
  archetype: string;
  verdict: string;
  roast: string;
  scoreReason: string[];
  missions: string[];        // renamed from upgrades
}

export function parseAIResponse(text: string): CheckResult {
  const lines = text.split("\n").map(l => l.trim()).filter(Boolean);

  let score = 50, archetype = "The Almost There", verdict = "Side Character", roast = "";
  let section: "none" | "why" | "missions" = "none";
  const scoreReason: string[] = [];
  const missions: string[] = [];

  for (const line of lines) {
    if (/^score:/i.test(line))          { const m = line.match(/(\d+)/); if (m) score = Math.min(100, Math.max(0, +m[1])); }
    else if (/^archetype:/i.test(line)) { archetype = line.replace(/^archetype:\s*/i, "").trim(); }
    else if (/^verdict:/i.test(line))   { verdict = line.replace(/^verdict:\s*/i, "").trim(); }
    else if (/^roast:/i.test(line))     { roast = line.replace(/^roast:\s*/i, "").trim(); }
    else if (/^why:/i.test(line))       { section = "why"; }
    else if (/^missions:/i.test(line))  { section = "missions"; }
    else if (/^[•\-\*]\s/.test(line))  {
      const item = line.replace(/^[•\-\*]\s+/, "").trim();
      if (section === "why") scoreReason.push(item);
      else if (section === "missions") missions.push(item);
    }
  }

  return {
    score, archetype, verdict,
    roast: roast || "You exist. That's both the problem and the plot.",
    scoreReason,
    missions: missions.length ? missions : [
      "Write down your top priority and work on it for 25 minutes — start right now",
      "Send the message or make the call you've been putting off — do it before tonight",
      "Close everything and do one thing fully before opening anything else",
    ],
  };
}