"use client";
import { useRef } from "react";
import type { Mission, MissionStatus } from "@/lib/missions";

interface Props {
  mission: Mission;
  index: number;
  onAccept: (id: string) => void;
  onComplete: (id: string) => void;
  onProof: (id: string, url: string) => void;
}

const STATUS_CONFIG: Record<MissionStatus, { label: string; color: string; bg: string }> = {
  locked:    { label: "Accept",    color: "#a855f7", bg: "rgba(168,85,247,0.12)" },
  accepted:  { label: "Mark Done", color: "#60a5fa", bg: "rgba(96,165,250,0.12)" },
  completed: { label: "Completed ✓", color: "#4ade80", bg: "rgba(74,222,128,0.1)" },
};

export default function MissionCard({ mission, index, onAccept, onComplete, onProof }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const cfg = STATUS_CONFIG[mission.status];
  const isSideQuest = mission.source === "sidequest";

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    onProof(mission.id, url);
    onComplete(mission.id);
  }

  return (
    <div style={{
      background: "#111", border: `1px solid ${mission.status === "completed" ? "rgba(74,222,128,0.2)" : "rgba(255,255,255,0.08)"}`,
      borderRadius: 12, padding: "1rem 1.25rem", marginBottom: "0.75rem",
      transition: "border-color 0.3s",
    }}>
      {/* Header row */}
      <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: "0.75rem" }}>
        <div style={{
          width: 24, height: 24, borderRadius: "50%", flexShrink: 0, marginTop: 1,
          background: isSideQuest ? "rgba(251,191,36,0.15)" : "rgba(168,85,247,0.15)",
          border: `1px solid ${isSideQuest ? "rgba(251,191,36,0.3)" : "rgba(168,85,247,0.3)"}`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 11, fontWeight: 700,
          color: isSideQuest ? "#fbbf24" : "#a855f7",
        }}>
          {isSideQuest ? "★" : index + 1}
        </div>
        <p style={{
          fontSize: "0.9rem", lineHeight: 1.5, color: mission.status === "completed" ? "#555" : "#d0d0d0",
          textDecoration: mission.status === "completed" ? "line-through" : "none",
          flex: 1, margin: 0,
        }}>
          {mission.title}
        </p>
      </div>

      {/* Proof image preview */}
      {mission.proofUrl && (
        <div style={{ marginBottom: "0.75rem" }}>
          <img src={mission.proofUrl} alt="proof" style={{ width: "100%", borderRadius: 8, maxHeight: 160, objectFit: "cover" }} />
        </div>
      )}

      {/* Action row */}
      <div style={{ display: "flex", gap: 8 }}>
        <button
          onClick={() => {
            if (mission.status === "locked") onAccept(mission.id);
            else if (mission.status === "accepted") onComplete(mission.id);
          }}
          disabled={mission.status === "completed"}
          style={{
            flex: 1, padding: "0.55rem", borderRadius: 8, fontSize: "0.8rem", fontWeight: 600,
            cursor: mission.status === "completed" ? "default" : "pointer",
            border: `1px solid ${cfg.color}44`,
            background: cfg.bg, color: cfg.color, fontFamily: "inherit",
          }}
        >
          {cfg.label}
        </button>

        {/* Proof upload — only when accepted */}
        {mission.status === "accepted" && (
          <>
            <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleFileChange} />
            <button
              onClick={() => fileRef.current?.click()}
              style={{
                padding: "0.55rem 0.75rem", borderRadius: 8, fontSize: "0.8rem",
                background: "transparent", border: "1px solid rgba(255,255,255,0.08)",
                color: "#555", cursor: "pointer", fontFamily: "inherit",
              }}
            >
              📸 Proof
            </button>
          </>
        )}
      </div>
    </div>
  );
}