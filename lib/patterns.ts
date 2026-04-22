import type { MemoryEntry } from "@/hooks/useMemory";

export interface Pattern {
  type: "repeat_behavior" | "score_trend" | "repeat_avoidance" | "fake_productivity" | "energy_drain";
  insight: string;          // shown to user
  promptHint: string;       // injected into AI prompt
}

export function detectPatterns(history: MemoryEntry[]): Pattern[] {
  if (history.length < 2) return [];
  const patterns: Pattern[] = [];

  // 1. Repeated behaviors (3+ times in last 7 days)
  const behaviorCount: Record<string, number> = {};
  history.forEach(e => e.behaviors?.forEach(b => {
    behaviorCount[b] = (behaviorCount[b] ?? 0) + 1;
  }));
  const repeated = Object.entries(behaviorCount)
    .filter(([, count]) => count >= 3)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2);

  repeated.forEach(([behavior, count]) => {
    patterns.push({
      type: "repeat_behavior",
      insight: `You've "${behavior}" ${count} out of the last ${history.length} days.`,
      promptHint: `Recurring pattern: user has "${behavior}" ${count} days in a row.`,
    });
  });

  // 2. Score trend
  if (history.length >= 3) {
    const recent = history.slice(-3).map(e => e.score);
    const allUp   = recent.every((s, i) => i === 0 || s > recent[i - 1]);
    const allDown = recent.every((s, i) => i === 0 || s < recent[i - 1]);
    const delta   = recent[recent.length - 1] - recent[0];

    if (allUp && delta >= 10) {
      patterns.push({
        type: "score_trend",
        insight: `Your score has gone up ${delta} points over the last 3 days. Something's working.`,
        promptHint: `Positive trend: scores have risen ${delta} points over 3 days.`,
      });
    } else if (allDown && Math.abs(delta) >= 10) {
      patterns.push({
        type: "score_trend",
        insight: `Your score has dropped ${Math.abs(delta)} points over 3 days. Worth paying attention to.`,
        promptHint: `Declining trend: scores have dropped ${Math.abs(delta)} points over 3 days.`,
      });
    }
  }

  // 3. Repeated avoidance
  const avoidanceCount: Record<string, number> = {};
  history.forEach(e => {
    if (e.avoidance && e.avoidance !== "Nothing — I faced it all") {
      avoidanceCount[e.avoidance] = (avoidanceCount[e.avoidance] ?? 0) + 1;
    }
  });
  const topAvoidance = Object.entries(avoidanceCount)
    .filter(([, c]) => c >= 2)
    .sort((a, b) => b[1] - a[1])[0];

  if (topAvoidance) {
    patterns.push({
      type: "repeat_avoidance",
      insight: `You've avoided "${topAvoidance[0]}" ${topAvoidance[1]} times recently. That's a pattern, not a coincidence.`,
      promptHint: `Avoidance pattern: user has avoided "${topAvoidance[0]}" ${topAvoidance[1]} times.`,
    });
  }

  // 4. Fake productivity (scrolled + did bare minimum + low alignment)
  const fakeProdDays = history.filter(e =>
    e.behaviors?.includes("Scrolled more than I should") &&
    (e.behaviors?.includes("Did the bare minimum") || e.alignment === "Avoided what mattered")
  );
  if (fakeProdDays.length >= 2) {
    patterns.push({
      type: "fake_productivity",
      insight: `${fakeProdDays.length} of your recent days had busy energy but low output. Busy ≠ productive.`,
      promptHint: `Fake productivity pattern: ${fakeProdDays.length} days of high activity but low alignment.`,
    });
  }

  // 5. Consistent energy drain
  const drainedDays = history.filter(e => e.energy === "Drained" || e.energy === "Low");
  if (drainedDays.length >= 3) {
    patterns.push({
      type: "energy_drain",
      insight: `You've been drained or low energy for ${drainedDays.length} of your last ${history.length} days. This isn't sustainable.`,
      promptHint: `Energy warning: user has been low/drained for ${drainedDays.length}/${history.length} recent days.`,
    });
  }

  return patterns.slice(0, 3); // max 3 insights
}

export function buildPatternPrompt(patterns: Pattern[]): string {
  if (patterns.length === 0) return "";
  const hints = patterns.map(p => `- ${p.promptHint}`).join("\n");
  return `\nDetected patterns from recent history:\n${hints}\nReference these patterns in your analysis where relevant. Call out repetition directly.`;
}