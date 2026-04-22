"use client";
import { useState } from "react";
import type { Task } from "@/lib/types";

interface Props {
  todayTasks: Task[];
  suggestedTasks: string[];        // from AI upgrades
  canAddTask: boolean;
  onAdd: (title: string, time?: string, source?: "ai" | "manual") => boolean;
  onToggle: (id: string) => void;
  onSkip: (id: string) => void;
  onPaywall: () => void;
}

export default function TaskScheduler({ todayTasks, suggestedTasks, canAddTask, onAdd, onToggle, onSkip, onPaywall }: Props) {
  const [manualInput, setManualInput] = useState("");
  const [manualTime, setManualTime] = useState("");

  function handleAdd(title: string, source: "ai" | "manual" = "manual") {
    const success = onAdd(title, manualTime || undefined, source);
    if (!success) { onPaywall(); return; }
    setManualInput(""); setManualTime("");
  }

  const pending = todayTasks.filter(t => t.status === "pending");
  const done = todayTasks.filter(t => t.status === "done");

  const s = {
    wrap: { background: "#111", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: "1.25rem 1.5rem", marginBottom: "1rem" },
    label: { fontSize: 10, letterSpacing: "0.18em", textTransform: "uppercase" as const, color: "#555", marginBottom: "0.75rem" },
    suggestion: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.5rem 0", borderBottom: "1px solid rgba(255,255,255,0.05)", gap: 8 },
    suggestionText: { fontSize: "0.875rem", color: "#aaa", flex: 1 },
    addBtn: { fontSize: 11, padding: "3px 10px", background: "rgba(168,85,247,0.15)", border: "1px solid rgba(168,85,247,0.3)", borderRadius: 6, color: "#a855f7", cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap" as const },
    task: (status: string) => ({
      display: "flex", alignItems: "center", gap: 10, padding: "0.5rem 0",
      borderBottom: "1px solid rgba(255,255,255,0.05)", opacity: status === "skipped" ? 0.4 : 1,
    }),
    checkbox: (done: boolean) => ({
      width: 18, height: 18, borderRadius: 4, border: `1px solid ${done ? "#a855f7" : "rgba(255,255,255,0.2)"}`,
      background: done ? "rgba(168,85,247,0.3)" : "transparent", cursor: "pointer",
      display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
    }),
    taskText: (done: boolean) => ({ fontSize: "0.875rem", color: done ? "#555" : "#ccc", textDecoration: done ? "line-through" : "none", flex: 1 }),
    manualRow: { display: "flex", gap: 6, marginTop: "0.75rem" },
    input: { flex: 1, background: "#181818", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, color: "#f0f0f0", fontSize: "0.8rem", padding: "0.5rem 0.75rem", fontFamily: "inherit", outline: "none" },
    timeInput: { width: 90, background: "#181818", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, color: "#f0f0f0", fontSize: "0.8rem", padding: "0.5rem 0.75rem", fontFamily: "inherit", outline: "none" },
  };

  // Filter out already-added suggestions
  const addedTitles = new Set(todayTasks.map(t => t.title));
  const availableSuggestions = suggestedTasks.filter(s => !addedTitles.has(s));

  return (
    <div style={s.wrap}>
      <p style={s.label}>Today's Plan</p>

      {/* AI suggestions to add */}
      {availableSuggestions.length > 0 && (
        <div style={{ marginBottom: "0.75rem" }}>
          <p style={{ fontSize: 11, color: "#555", marginBottom: "0.5rem" }}>Add from AI suggestions:</p>
          {availableSuggestions.map((sug, i) => (
            <div key={i} style={s.suggestion}>
              <span style={s.suggestionText}>{sug}</span>
              <button style={s.addBtn} onClick={() => handleAdd(sug, "ai")}>+ Add</button>
            </div>
          ))}
        </div>
      )}

      {/* Current tasks */}
      {todayTasks.length > 0 && (
        <div style={{ marginBottom: "0.75rem" }}>
          {todayTasks.map(task => (
            <div key={task.id} style={s.task(task.status)}>
              <div style={s.checkbox(task.status === "done")} onClick={() => onToggle(task.id)}>
                {task.status === "done" && <span style={{ color: "#a855f7", fontSize: 11 }}>✓</span>}
              </div>
              <span style={s.taskText(task.status === "done")}>
                {task.time && <span style={{ color: "#555", marginRight: 6, fontSize: 11 }}>{task.time}</span>}
                {task.title}
              </span>
              {task.status === "pending" && (
                <button onClick={() => onSkip(task.id)} style={{ background: "none", border: "none", color: "#333", cursor: "pointer", fontSize: 11, fontFamily: "inherit" }}>skip</button>
              )}
            </div>
          ))}
          <p style={{ fontSize: 12, color: "#555", marginTop: "0.5rem" }}>
            {done.length}/{todayTasks.length} done
            {done.length === todayTasks.length && todayTasks.length > 0 && " 🎉"}
          </p>
        </div>
      )}

      {/* Manual add */}
      <div style={s.manualRow}>
        <input style={s.input} value={manualInput} onChange={e => setManualInput(e.target.value)}
          placeholder="Add a task manually…" onKeyDown={e => e.key === "Enter" && manualInput.trim() && handleAdd(manualInput.trim())} />
        <input style={s.timeInput} type="time" value={manualTime} onChange={e => setManualTime(e.target.value)} />
        <button style={{ ...s.addBtn, padding: "0.5rem 0.75rem" }}
          onClick={() => manualInput.trim() && handleAdd(manualInput.trim())}>+</button>
      </div>

      {!canAddTask && (
        <p style={{ fontSize: 11, color: "#7c3aed", marginTop: "0.5rem", cursor: "pointer" }} onClick={onPaywall}>
          Free limit reached — upgrade for unlimited tasks ↗
        </p>
      )}
    </div>
  );
}