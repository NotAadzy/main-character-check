"use client";

import { useState, useRef } from "react";
import ScoreRing from "@/components/ScoreRing";
import LoadingSpinner from "@/components/LoadingSpinner";
import ShareModal from "@/components/ShareModal";
import { parseAIResponse, type CheckResult } from "@/lib/parseResponse";

type Screen = "landing" | "loading" | "results";

const FREE_LIMIT = 3;

export default function Home() {
  const [screen, setScreen] = useState<Screen>("landing");
  const [input, setInput] = useState("");
  const [result, setResult] = useState<CheckResult | null>(null);
  const [error, setError] = useState("");
  const [checksUsed, setChecksUsed] = useState(0);
  const [showShare, setShowShare] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const remaining = FREE_LIMIT - checksUsed;

  async function handleCheck() {
    if (!input.trim()) { setError("Say something. Anything. We need something to work with."); return; }
    if (checksUsed >= FREE_LIMIT) { setError("You've used your 3 free checks today. Come back tomorrow."); return; }

    setError("");
    setScreen("loading");

    try {
      const res = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: input.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setResult(parseAIResponse(data.result));
      setChecksUsed((n) => n + 1);
      setScreen("results");
    } catch (err: unknown) {
      setScreen("landing");
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
    }
  }

  function handleTryAgain() {
    setResult(null);
    setInput("");
    setError("");
    setScreen("landing");
    setTimeout(() => textareaRef.current?.focus(), 100);
  }

  // ─── Styles (inline to keep everything in one file) ─────────────────────────

  const s = {
    app: {
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column" as const,
      alignItems: "center",
      justifyContent: "center",
      padding: "2rem 1.5rem",
    },
    screen: { width: "100%", maxWidth: 520 },
    brand: { fontSize: 11, letterSpacing: "0.2em", color: "#555", textTransform: "uppercase" as const, marginBottom: "2rem", textAlign: "center" as const },
    brandAccent: { color: "#a855f7" },
    heroTitle: { fontSize: "clamp(2rem, 5vw, 3rem)", fontWeight: 700, lineHeight: 1.1, textAlign: "center" as const, marginBottom: "0.75rem", letterSpacing: "-0.02em" },
    heroSub: { color: "#666", textAlign: "center" as const, fontSize: "0.95rem", marginBottom: "2.5rem" },
    errorBox: { background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 8, padding: "0.75rem 1rem", fontSize: 13, color: "#f87171", marginBottom: "1rem" },
    textareaWrap: { position: "relative" as const, marginBottom: "1.25rem" },
    textarea: {
      width: "100%", minHeight: 140, background: "#181818", border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: 12, color: "#f0f0f0", fontSize: "0.95rem", lineHeight: 1.6, padding: "1rem 1.25rem",
      resize: "none" as const, outline: "none", fontFamily: "inherit",
    },
    charCount: { position: "absolute" as const, bottom: 10, right: 14, fontSize: 11, color: "#444" },
    btnPrimary: {
      width: "100%", padding: "0.875rem", background: "linear-gradient(135deg,#7c3aed,#2563eb)",
      border: "none", borderRadius: 10, color: "white", fontSize: "1rem", fontWeight: 600,
      cursor: "pointer", letterSpacing: "0.01em", fontFamily: "inherit",
    },
    freeBadge: { display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: "1.25rem" },
    freeDots: { display: "flex", gap: 5 },
    dot: (used: boolean) => ({ width: 8, height: 8, borderRadius: "50%", background: used ? "#333" : "#a855f7" }),
    freeText: { fontSize: 12, color: "#444" },
    section: { background: "#111", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: "1.25rem 1.5rem", marginBottom: "1rem" },
    sectionLabel: { fontSize: 10, letterSpacing: "0.18em", textTransform: "uppercase" as const, color: "#555", marginBottom: "0.6rem" },
    roastText: { fontSize: "1rem", lineHeight: 1.65, color: "#d0d0d0", fontStyle: "italic" as const },
    upgradeItem: { display: "flex", gap: "0.75rem", alignItems: "flex-start" as const, padding: "0.5rem 0", borderBottom: "1px solid rgba(255,255,255,0.08)" },
    upgradeNum: { fontSize: 11, fontWeight: 700, color: "#a855f7", marginTop: 2, minWidth: 16 },
    upgradeText: { fontSize: "0.9rem", lineHeight: 1.5, color: "#ccc" },
    btnRow: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginTop: "1.5rem" },
    btnGhost: { padding: "0.75rem", background: "transparent", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, color: "#888", fontSize: "0.875rem", fontWeight: 500, cursor: "pointer", fontFamily: "inherit" },
    btnShare: { padding: "0.75rem", background: "rgba(168,85,247,0.15)", border: "1px solid rgba(168,85,247,0.3)", borderRadius: 10, color: "#a855f7", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" },
  };

  return (
    <main style={s.app}>
      {/* ── LANDING ── */}
      {screen === "landing" && (
        <div style={s.screen} className="fade-in">
          <p style={s.brand}><span style={s.brandAccent}>✦</span> Main Character Check</p>
          <h1 style={s.heroTitle}>Are you the<br />main character today?</h1>
          <p style={s.heroSub}>Be honest. We'll know.</p>

          {error && <div style={s.errorBox}>{error}</div>}

          <div style={s.textareaWrap}>
            <textarea
              ref={textareaRef}
              style={s.textarea}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={600}
              placeholder="Describe your day… what actually happened, how you felt, what you did or didn't do."
              onKeyDown={(e) => e.key === "Enter" && e.metaKey && handleCheck()}
            />
            <span style={s.charCount}>{input.length}/600</span>
          </div>

          <button style={s.btnPrimary} onClick={handleCheck} disabled={checksUsed >= FREE_LIMIT}>
            Check My Energy →
          </button>

          <div style={s.freeBadge}>
            <div style={s.freeDots}>
              {Array.from({ length: FREE_LIMIT }).map((_, i) => (
                <div key={i} style={s.dot(i < checksUsed)} />
              ))}
            </div>
            <span style={s.freeText}>
              {remaining > 0
                ? `${remaining} free check${remaining === 1 ? "" : "s"} today`
                : "No free checks left — upgrade for unlimited"}
            </span>
          </div>
        </div>
      )}

      {/* ── LOADING ── */}
      {screen === "loading" && (
        <div style={s.screen}>
          <LoadingSpinner />
        </div>
      )}

      {/* ── RESULTS ── */}
      {screen === "results" && result && (
        <div style={s.screen} className="fade-in">
          <p style={s.brand}><span style={s.brandAccent}>✦</span> Your Results</p>

          <ScoreRing score={result.score} verdict={result.verdict} />

          <div style={s.section}>
            <p style={s.sectionLabel}>The Honest Truth</p>
            <p style={s.roastText}>"{result.roast}"</p>
          </div>

          <div style={s.section}>
            <p style={s.sectionLabel}>Upgrade Path</p>
            {result.upgrades.map((u, i) => (
              <div key={i} style={{ ...s.upgradeItem, ...(i === result.upgrades.length - 1 ? { borderBottom: "none", paddingBottom: 0 } : {}) }}>
                <span style={s.upgradeNum}>0{i + 1}</span>
                <span style={s.upgradeText}>{u}</span>
              </div>
            ))}
          </div>

          <div style={s.btnRow}>
            <button style={s.btnGhost} onClick={handleTryAgain}>Try Again</button>
            <button style={s.btnShare} onClick={() => setShowShare(true)}>Share Result ↗</button>
          </div>
        </div>
      )}

      {/* ── SHARE MODAL ── */}
      {showShare && result && (
        <ShareModal result={result} onClose={() => setShowShare(false)} />
      )}
    </main>
  );
}
