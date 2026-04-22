"use client";
import type { Task } from "@/lib/types";

interface Props {
  yesterdayTasks: Task[];
  onMark: (id: string, status: "done" | "skipped") => void;
  onDismiss: () => void;
}

export default function AccountabilityPrompt({ yesterdayTasks, onMark, onDismiss }: Props) {
  const pending = yesterdayTasks.filter(t => t.status === "pending");
  if (pending.length === 0) return null;

  return (
    <div style={{ background: "#0f0f0f", border: "1px solid rgba(168,85,247,0.2)", borderRadius: 14, padding: "1.25rem 1.5rem", marginBottom: "1.5rem" }}>
      <p style={{ fontSize: 10, letterSpacing: "0.18em", textTransform: "uppercase", color: "#a855f7", marginBottom: "0.6rem" }}>
        Yesterday's Plan — Did you do it?
      </p>
      {pending.map(task => (
        <div key={task.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.5rem 0", borderBottom: "1px solid rgba(255,255,255,0.05)", gap: 8 }}>
          <span style={{ fontSize: "0.875rem", color: "#ccc", flex: 1 }}>{task.title}</span>
          <div style={{ display: "flex", gap: 6 }}>
            <button onClick={() => onMark(task.id, "done")} style={{ fontSize: 11, padding: "3px 10px", background: "rgba(74,222,128,0.1)", border: "1px solid rgba(74,222,128,0.3)", borderRadius: 6, color: "#4ade80", cursor: "pointer", fontFamily: "inherit" }}>Did it ✓</button>
            <button onClick={() => onMark(task.id, "skipped")} style={{ fontSize: 11, padding: "3px 10px", background: "transparent", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 6, color: "#555", cursor: "pointer", fontFamily: "inherit" }}>Nope</button>
          </div>
        </div>
      ))}
      <button onClick={onDismiss} style={{ background: "none", border: "none", color: "#444", fontSize: 12, cursor: "pointer", marginTop: "0.75rem", fontFamily: "inherit" }}>dismiss</button>
    </div>
  );
}