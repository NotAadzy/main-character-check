export interface CheckResult {
  score: number;
  verdict: string;
  roast: string;
  upgrades: string[];
}

export function parseAIResponse(text: string): CheckResult {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);

  let score = 50;
  let verdict = "Side Character";
  let roast = "";
  const upgrades: string[] = [];

  for (const line of lines) {
    if (/^score:/i.test(line)) {
      const m = line.match(/(\d+)/);
      if (m) score = Math.min(100, Math.max(0, parseInt(m[1])));
    } else if (/^verdict:/i.test(line)) {
      verdict = line.replace(/^verdict:\s*/i, "").trim();
    } else if (/^roast:/i.test(line)) {
      roast = line.replace(/^roast:\s*/i, "").trim();
    } else if (/^[•\-\*]\s/.test(line)) {
      upgrades.push(line.replace(/^[•\-\*]\s+/, "").trim());
    }
  }

  return {
    score,
    verdict,
    roast: roast || "You exist. That's both the problem and the plot.",
    upgrades: upgrades.length
      ? upgrades
      : [
          "Set one boundary today and actually stick to it",
          "Do something just for yourself, no justification needed",
          "Put the phone down for 30 mins and actually be somewhere",
        ],
  };
}
