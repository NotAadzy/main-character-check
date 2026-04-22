"use client";
import type { Pattern } from "@/lib/patterns";

interface Props {
  patterns: Pattern[];
}

const TYPE_ICON: Record<Pattern["type"], string> = {
  repeat_behavior:  "↻",
  score_trend:      "↗",
  repeat_avoidance: "⚠",
  fake_productivity:"◎",
  energy_drain:     "↓",
};

export default function PatternInsights({ patterns }: Props) {
  if (patterns.length === 0) return null;

  return (
    <div style={{
      background: "#0f0f0f",
      border: "1px solid rgba(96,165,250,0.2)",
      borderRadius: 14, padding: "1.25rem 1.5rem", marginBottom: "1rem",
    }}>
      <p style={{ fontSize: 10, letterSpacing: "0.18em", textTransform: "uppercase", color: "#60a5fa", marginBottom: "0.75rem" }}>
        What we're noticing
      </p>
      {patterns.map((p, i) => (
        <div key={i} style={{
          display: "flex", gap: 10, alignItems: "flex-start",
          padding: "0.5rem 0",
          borderBottom: i < patterns.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none",
        }}>
          <span style={{ color: "#60a5fa", fontSize: 13, marginTop: 1, minWidth: 16, fontWeight: 700 }}>
            {TYPE_ICON[p.type]}
          </span>
          <p style={{ fontSize: "0.875rem", color: "#aaa", lineHeight: 1.5, margin: 0 }}>
            {p.insight}
          </p>
        </div>
      ))}
    </div>
  );
}