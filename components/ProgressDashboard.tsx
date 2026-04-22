"use client";
import type { DayEntry } from "@/lib/types";

interface Props {
  last7: DayEntry[];
  avgScore: number;
  streak: number;
  completionRate: number;
}

export default function ProgressDashboard({ last7, avgScore, streak, completionRate }: Props) {
  const max = Math.max(...last7.map(d => d.score), 1);

  return (
    <div style={{ background: "#111", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: "1.25rem 1.5rem", marginBottom: "1rem" }}>
      <p style={{ fontSize: 10, letterSpacing: "0.18em", textTransform: "uppercase", color: "#555", marginBottom: "1rem" }}>Your Arc</p>

      {/* Stat row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: "1.25rem" }}>
        {[
          { label: "Avg Score", value: avgScore || "—" },
          { label: "Streak", value: streak ? `${streak}d 🔥` : "—" },
          { label: "Task Rate", value: completionRate ? `${completionRate}%` : "—" },
        ].map(stat => (
          <div key={stat.label} style={{ background: "#0a0a0a", borderRadius: 10, padding: "0.75rem", textAlign: "center" }}>
            <div style={{ fontSize: "1.2rem", fontWeight: 700, color: "#f0f0f0" }}>{stat.value}</div>
            <div style={{ fontSize: 10, color: "#555", marginTop: 2 }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Bar chart */}
      {last7.length > 0 ? (
        <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 60 }}>
          {last7.map((d, i) => {
            const color = d.score >= 75 ? "#a855f7" : d.score >= 55 ? "#60a5fa" : d.score >= 35 ? "#f59e0b" : "#6b7280";
            const h = Math.max(4, (d.score / max) * 60);
            const dayLabel = new Date(d.date + "T12:00:00").toLocaleDateString("en", { weekday: "short" }).slice(0, 1);
            return (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                <div style={{ fontSize: 9, color: "#555" }}>{d.score}</div>
                <div style={{ width: "100%", height: h, background: color, borderRadius: 3, opacity: i === last7.length - 1 ? 1 : 0.5 }} />
                <div style={{ fontSize: 9, color: "#555" }}>{dayLabel}</div>
              </div>
            );
          })}
        </div>
      ) : (
        <p style={{ fontSize: 13, color: "#333", textAlign: "center" }}>Complete a few checks to see your arc</p>
      )}
    </div>
  );
}