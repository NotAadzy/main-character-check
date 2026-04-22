"use client";

import { useRef, useState } from "react";
import type { CheckResult } from "@/lib/parseResponse";

interface Props {
  result: CheckResult;
  onClose: () => void;
}

function getScoreColor(score: number) {
  if (score >= 75) return "#a855f7";
  if (score >= 55) return "#60a5fa";
  if (score >= 35) return "#f59e0b";
  return "#6b7280";
}

export default function ShareModal({ result, onClose }: Props) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [toast, setToast] = useState("");
  const color = getScoreColor(result.score);
  const shortRoast = result.roast.length > 90 ? result.roast.slice(0, 87) + "…" : result.roast;

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  }

  async function downloadCard() {
    try {
      const html2canvas = (await import("html2canvas")).default;
      if (!cardRef.current) return;
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: "#0a0a0a",
        scale: 2,
        logging: false,
        useCORS: true,
      });
      const link = document.createElement("a");
      link.download = "main-character-check.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch {
      showToast("Save failed — try a screenshot instead");
    }
  }

  async function copyText() {
    const text = `My Main Character Score: ${result.score}/100\n"${result.verdict}"\n\n${result.roast}\n\nCheck yours → maincharactercheck.app`;
    try {
      await navigator.clipboard.writeText(text);
      showToast("Copied to clipboard!");
    } catch {
      showToast("Copy failed — select manually");
    }
  }

  return (
    <div
      onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.85)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 100,
        padding: "1rem",
      }}
    >
      <div
        style={{
          background: "#0f0f0f",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: 20,
          padding: "1.5rem",
          width: "100%",
          maxWidth: 400,
        }}
      >
        <p style={{ fontSize: "0.9rem", fontWeight: 600, marginBottom: "1.25rem", textAlign: "center", color: "#888" }}>
          Your shareable card
        </p>

        {/* Card preview */}
        <div
          ref={cardRef}
          style={{
            background: "#0a0a0a",
            border: "1px solid #1f1f1f",
            borderRadius: 16,
            padding: "2rem 1.5rem",
            textAlign: "center",
            position: "relative",
            overflow: "hidden",
            marginBottom: "1.25rem",
          }}
        >
          {/* Top accent line */}
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: "linear-gradient(90deg,#7c3aed,#2563eb)" }} />

          <div style={{ fontSize: "3.5rem", fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1, color }}>
            {result.score}
          </div>
          <div style={{ fontSize: "0.75rem", color: "#555", letterSpacing: "0.1em", marginTop: "0.25rem" }}>
            /100 · MAIN CHARACTER CHECK
          </div>
          <div style={{ fontSize: "0.7rem", color: "#a855f7", fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase", margin: "0.4rem 0" }}>
                      {result.archetype}
          </div>
          <div style={{ fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.15em", margin: "0.75rem 0", color }}>
            {result.verdict.toUpperCase()}
          </div>
          <div style={{ fontSize: "0.8rem", color: "#777", lineHeight: 1.5, fontStyle: "italic" }}>
            "{shortRoast}"
          </div>
          <div style={{ fontSize: 10, color: "#333", letterSpacing: "0.15em", textTransform: "uppercase", marginTop: "1rem" }}>
            maincharactercheck.app
          </div>
        </div>

        {toast && (
          <p style={{ fontSize: 11, color: "#888", textAlign: "center", marginBottom: "0.5rem" }}>{toast}</p>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
          <button
            onClick={downloadCard}
            style={{
              padding: "0.75rem",
              background: "linear-gradient(135deg,#7c3aed,#2563eb)",
              border: "none",
              borderRadius: 10,
              color: "white",
              fontSize: "0.875rem",
              fontWeight: 600,
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            Save as PNG
          </button>
          <button
            onClick={copyText}
            style={{
              padding: "0.75rem",
              background: "transparent",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 10,
              color: "#888",
              fontSize: "0.875rem",
              fontWeight: 500,
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            Copy Text
          </button>
        </div>

        <button
          onClick={onClose}
          style={{
            display: "block",
            width: "100%",
            padding: "0.6rem",
            background: "transparent",
            border: "none",
            color: "#444",
            fontSize: 13,
            cursor: "pointer",
            marginTop: "0.75rem",
            fontFamily: "inherit",
          }}
        >
          close
        </button>
      </div>
    </div>
  );
}
