"use client";

interface Props {
  streak: number;
  yesterdayScore: number | null;
  todayScore: number;
}

export default function StreakBadge({ streak, yesterdayScore, todayScore }: Props) {
  if (streak === 0) return null;

  const diff = yesterdayScore !== null ? todayScore - yesterdayScore : null;
  const arrow = diff === null ? "" : diff > 0 ? " ↑" : diff < 0 ? " ↓" : " →";
  const diffColor = diff === null ? "#555" : diff > 0 ? "#4ade80" : diff < 0 ? "#f87171" : "#888";

  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "center",
      gap: 12, marginBottom: "1.5rem", flexWrap: "wrap",
    }}>
      <div style={{
        display: "flex", alignItems: "center", gap: 6,
        background: "rgba(168,85,247,0.1)", border: "1px solid rgba(168,85,247,0.25)",
        borderRadius: 100, padding: "0.3rem 0.9rem", fontSize: 13,
      }}>
        <span style={{ fontSize: 14 }}>🔥</span>
        <span style={{ color: "#a855f7", fontWeight: 600 }}>{streak}-day streak</span>
      </div>

      {diff !== null && (
        <div style={{
          display: "flex", alignItems: "center", gap: 4,
          background: "#111", border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: 100, padding: "0.3rem 0.9rem", fontSize: 13,
        }}>
          <span style={{ color: "#555" }}>Yesterday: {yesterdayScore}</span>
          <span style={{ color: diffColor, fontWeight: 600 }}>→ Today: {todayScore}{arrow}</span>
        </div>
      )}
    </div>
  );
}