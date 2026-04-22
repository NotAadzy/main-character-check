"use client";
import { getLeaderboard, type LeaderboardEntry } from "@/lib/missions";

interface Props {
  streak: number;
  totalCompleted: number;
}

export default function Leaderboard({ streak, totalCompleted }: Props) {
  const entries = getLeaderboard(streak, totalCompleted);
  const yourRank = entries.findIndex(e => e.isYou) + 1;

  return (
    <div style={{ background: "#111", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: "1.25rem 1.5rem", marginBottom: "1rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
        <p style={{ fontSize: 10, letterSpacing: "0.18em", textTransform: "uppercase", color: "#555" }}>Leaderboard</p>
        {yourRank > 0 && <span style={{ fontSize: 11, color: "#a855f7" }}>You're #{yourRank}</span>}
      </div>

      {entries.map((entry, i) => (
        <div key={entry.name} style={{
            display: "flex", alignItems: "center", gap: 10,
            borderBottom: i < entries.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none",
            background: entry.isYou ? "rgba(168,85,247,0.05)" : "transparent",
            borderRadius: entry.isYou ? 6 : 0,
            padding: "0.5rem 0.5rem",
            }}>
          <span style={{ fontSize: 12, color: i < 3 ? ["#fbbf24","#9ca3af","#92400e"][i] : "#333", fontWeight: 700, minWidth: 16 }}>
            {i + 1}
          </span>
          <span style={{ flex: 1, fontSize: "0.875rem", color: entry.isYou ? "#a855f7" : "#888", fontWeight: entry.isYou ? 600 : 400 }}>
            {entry.name}
          </span>
          <span style={{ fontSize: 11, color: "#555" }}>{entry.streak}d 🔥</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: entry.isYou ? "#a855f7" : "#666" }}>
            {entry.missionsCompleted}
          </span>
        </div>
      ))}
    </div>
  );
}