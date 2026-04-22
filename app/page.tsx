"use client";

import StepFlow from "@/components/StepFlow";
import type { StructuredDay } from "@/lib/buildPrompt";
import { buildPromptFromStructured } from "@/lib/buildPrompt";
import { useState, useEffect } from "react";
import ScoreRing from "@/components/ScoreRing";
import LoadingSpinner from "@/components/LoadingSpinner";
import ShareModal from "@/components/ShareModal";
import StreakBadge from "@/components/StreakBadge";
import PaywallModal from "@/components/PaywallModal";
import { parseAIResponse, type CheckResult } from "@/lib/parseResponse";
import { saveToday, getStreak, getYesterdayScore } from "@/lib/streak";
import MissionCard from "@/components/MissionCard";
import Leaderboard from "@/components/Leaderboard";
import {
  type Mission, createMissionsFromAI, getRandomSideQuests,
  saveMissions, getTotalCompleted,
} from "@/lib/missions";
import { detectPatterns, buildPatternPrompt, type Pattern } from "@/lib/patterns";
import PatternInsights from "@/components/PatternInsights";
import { useMemory } from "@/hooks/useMemory";

type Screen = "landing" | "loading" | "results";
type Mode = "normal" | "brutal";

const FREE_LIMIT = 3;

export default function Home() {
  const [screen, setScreen] = useState<Screen>("landing");
  const [result, setResult] = useState<CheckResult | null>(null);
  const [error, setError] = useState("");
  const [checksUsed, setChecksUsed] = useState(0);
  const [showShare, setShowShare] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [mode, setMode] = useState<Mode>("normal");
  const [streak, setStreak] = useState(0);
  const [yesterdayScore, setYesterdayScore] = useState<number | null>(null);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [totalCompleted, setTotalCompleted] = useState(0);
  const [patterns, setPatterns] = useState<Pattern[]>([]);

  // Memory hook — provides history for pattern detection
  const { history, saveEntry } = useMemory();

  // Animation reveal states
  const [showScore, setShowScore] = useState(false);
  const [showArchetype, setShowArchetype] = useState(false);
  const [showRoast, setShowRoast] = useState(false);
  const [showUpgrades, setShowUpgrades] = useState(false);

  useEffect(() => {
    setStreak(getStreak());
    setYesterdayScore(getYesterdayScore());
    setTotalCompleted(getTotalCompleted());
  }, []);

  function handleAccept(id: string) {
    const updated = missions.map(m => m.id === id ? { ...m, status: "accepted" as const } : m);
    setMissions(updated);
    saveMissions(updated);
  }

  function handleComplete(id: string) {
    const updated = missions.map(m => m.id === id ? { ...m, status: "completed" as const } : m);
    setMissions(updated);
    saveMissions(updated);
    setTotalCompleted(getTotalCompleted());
  }

  function handleProof(id: string, url: string) {
    const updated = missions.map(m => m.id === id ? { ...m, proofUrl: url } : m);
    setMissions(updated);
    saveMissions(updated);
  }

  function triggerRevealSequence() {
    setShowScore(false);
    setShowArchetype(false);
    setShowRoast(false);
    setShowUpgrades(false);
    setTimeout(() => setShowScore(true), 100);
    setTimeout(() => setShowArchetype(true), 600);
    setTimeout(() => setShowRoast(true), 1100);
    setTimeout(() => setShowUpgrades(true), 1600);
  }

  async function handleCheck(data: StructuredDay) {
    if (checksUsed >= FREE_LIMIT) { setShowPaywall(true); return; }

    const description = buildPromptFromStructured(data);
    setError("");
    setScreen("loading");

    // Detect patterns from history and build prompt context
    const detectedPatterns = detectPatterns(history);
    const patternContext = buildPatternPrompt(detectedPatterns);
    setPatterns(detectedPatterns);

    try {
      const res = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description, mode, patternContext }),
      });

      const json = await res.json();

      if (res.status === 429 || json.error === "LIMIT_REACHED") {
        setScreen("landing");
        setShowPaywall(true);
        return;
      }

      if (!res.ok) throw new Error(json.error || "Something went wrong.");

      const parsed = parseAIResponse(json.result);
      setResult(parsed);
      setChecksUsed((n) => n + 1);

      // Save full structured entry to memory for future pattern detection
      saveEntry({
        score: parsed.score,
        archetype: parsed.archetype,
        behaviors: data.behaviors,
        energy: data.energy,
        alignment: data.alignment,
        avoidance: data.avoidance,
      });

      // Create missions from AI output
      const aiMissions = createMissionsFromAI(parsed.missions);
      const sideQuests = getRandomSideQuests(2);
      const allMissions = [...aiMissions, ...sideQuests];
      setMissions(allMissions);
      saveMissions(allMissions);
      setTotalCompleted(getTotalCompleted());

      saveToday(parsed.score, parsed.archetype);
      setStreak(getStreak());
      setYesterdayScore(getYesterdayScore());

      setScreen("results");
      triggerRevealSequence();
    } catch (err) {
      setScreen("landing");
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  function handleTryAgain() {
    setResult(null);
    setError("");
    setScreen("landing");
  }

  const s = {
    app: { minHeight: "100vh", display: "flex", flexDirection: "column" as const, alignItems: "center", justifyContent: "center", padding: "2rem 1.5rem" },
    screen: { width: "100%", maxWidth: 520 },
    brand: { fontSize: 11, letterSpacing: "0.2em", color: "#555", textTransform: "uppercase" as const, marginBottom: "1.5rem", textAlign: "center" as const },
    heroTitle: { fontSize: "clamp(1.75rem,5vw,2.75rem)", fontWeight: 700, lineHeight: 1.1, textAlign: "center" as const, marginBottom: "0.5rem", letterSpacing: "-0.02em" },
    heroSub: { color: "#666", textAlign: "center" as const, fontSize: "0.9rem", marginBottom: "1.5rem" },
    errorBox: { background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 8, padding: "0.75rem 1rem", fontSize: 13, color: "#f87171", marginBottom: "1rem" },
    archetypeTag: { textAlign: "center" as const, marginBottom: "0.5rem", opacity: showArchetype ? 1 : 0, transform: showArchetype ? "translateY(0)" : "translateY(8px)", transition: "all 0.5s ease" },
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
          <p style={s.brand}><span style={{ color: "#a855f7" }}>✦</span> Main Character Check</p>
          <h1 style={s.heroTitle}>Are you the<br />main character today?</h1>
          <p style={s.heroSub}>Be honest. We'll know.</p>

          {streak > 0 && (
            <StreakBadge streak={streak} yesterdayScore={yesterdayScore} todayScore={0} />
          )}

          {error && <div style={s.errorBox}>{error}</div>}

          <StepFlow
            onSubmit={handleCheck}
            isLoading={false}
            checksUsed={checksUsed}
            freeLimit={FREE_LIMIT}
            mode={mode}
            onModeChange={setMode}
            canUseBrutalMode={true}
            onPaywall={() => setShowPaywall(true)}
          />
        </div>
      )}

      {/* ── LOADING ── */}
      {screen === "loading" && (
        <div style={s.screen}><LoadingSpinner /></div>
      )}

      {/* ── RESULTS ── */}
      {screen === "results" && result && (
        <div style={s.screen} className="fade-in">
          <p style={s.brand}><span style={{ color: "#a855f7" }}>✦</span> Your Results</p>

          {streak > 0 && (
            <StreakBadge streak={streak} yesterdayScore={yesterdayScore} todayScore={result.score} />
          )}

          {/* Archetype — appears second */}
          <div style={s.archetypeTag}>
            <span style={{ fontSize: "0.8rem", letterSpacing: "0.15em", textTransform: "uppercase" as const, color: "#a855f7", fontWeight: 700 }}>
              {result.archetype}
            </span>
          </div>

          {/* Score ring — appears first */}
          <div style={{ opacity: showScore ? 1 : 0, transform: showScore ? "scale(1)" : "scale(0.9)", transition: "all 0.5s cubic-bezier(.34,1.56,.64,1)" }}>
            <ScoreRing score={result.score} verdict={result.verdict} />
          </div>

          {/* Roast — appears third */}
          <div style={{ opacity: showRoast ? 1 : 0, transform: showRoast ? "translateY(0)" : "translateY(10px)", transition: "all 0.5s ease" }}>
            <div style={s.section}>
              <p style={s.sectionLabel}>{mode === "brutal" ? "😈 No Mercy" : "The Honest Truth"}</p>
              <p style={s.roastText}>"{result.roast}"</p>
            </div>
          </div>

          {/* Score reasons */}
          {result.scoreReason?.length > 0 && (
            <div style={{ opacity: showRoast ? 1 : 0, transform: showRoast ? "translateY(0)" : "translateY(10px)", transition: "all 0.5s ease 0.2s" }}>
              <div style={s.section}>
                <p style={s.sectionLabel}>Why this score</p>
                {result.scoreReason.map((r, i) => (
                  <div key={i} style={{ ...s.upgradeItem, ...(i === result.scoreReason.length - 1 ? { borderBottom: "none", paddingBottom: 0 } : {}) }}>
                    <span style={{ ...s.upgradeNum, color: "#60a5fa" }}>→</span>
                    <span style={s.upgradeText}>{r}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Pattern insights */}
          {patterns.length > 0 && (
            <div style={{ opacity: showRoast ? 1 : 0, transition: "opacity 0.5s ease 0.3s" }}>
              <PatternInsights patterns={patterns} />
            </div>
          )}

          {/* Missions — appears last */}
          <div style={{ opacity: showUpgrades ? 1 : 0, transform: showUpgrades ? "translateY(0)" : "translateY(10px)", transition: "all 0.5s ease" }}>

            {/* AI Missions */}
            <div style={s.section}>
              <p style={s.sectionLabel}>Your Missions</p>
              {missions.filter(m => m.source === "ai").map((m, i) => (
                <MissionCard key={m.id} mission={m} index={i}
                  onAccept={handleAccept} onComplete={handleComplete} onProof={handleProof} />
              ))}
            </div>

            {/* Side Quests */}
            <div style={s.section}>
              <p style={s.sectionLabel}>Side Quests ★</p>
              {missions.filter(m => m.source === "sidequest").map((m, i) => (
                <MissionCard key={m.id} mission={m} index={i}
                  onAccept={handleAccept} onComplete={handleComplete} onProof={handleProof} />
              ))}
            </div>

            {/* Leaderboard toggle */}
            <button
              onClick={() => setShowLeaderboard(v => !v)}
              style={{ width: "100%", padding: "0.7rem", background: "transparent", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, color: "#555", fontSize: "0.875rem", cursor: "pointer", fontFamily: "inherit", marginBottom: "1rem" }}
            >
              {showLeaderboard ? "Hide" : "🏆 View Leaderboard"}
            </button>

            {showLeaderboard && <Leaderboard streak={streak} totalCompleted={totalCompleted} />}
          </div>

          <div style={{ ...s.btnRow, opacity: showUpgrades ? 1 : 0, transition: "opacity 0.5s ease" }}>
            <button style={s.btnGhost} onClick={handleTryAgain}>Try Again</button>
            <button style={s.btnShare} onClick={() => setShowShare(true)}>Share Result ↗</button>
          </div>
        </div>
      )}

      {/* ── MODALS ── */}
      {showShare && result && <ShareModal result={result} onClose={() => setShowShare(false)} />}
      {showPaywall && <PaywallModal onClose={() => setShowPaywall(false)} />}
    </main>
  );
}