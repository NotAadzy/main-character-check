"use client";
import { useState, useEffect } from "react";
import type { StructuredDay } from "@/lib/buildPrompt";

interface Props {
  onSubmit: (data: StructuredDay) => void;
  isLoading: boolean;
  checksUsed: number;
  freeLimit: number;
  mode: "normal" | "brutal";
  onModeChange: (m: "normal" | "brutal") => void;
  canUseBrutalMode: boolean;
  onPaywall: () => void;
}

// ── Step definitions ──────────────────────────────────────────────────────────

const STEPS = [
  {
    id: "behaviors",
    label: "What did you actually do today?",
    sub: "Pick up to 4",
    type: "multi",
    max: 4,
    options: [
      "Scrolled more than I should",
      "Procrastinated",
      "Focused deeply",
      "Took action",
      "Worked on something important",
      "Did the bare minimum",
      "Had momentum",
      "Kept switching tasks",
    ],
  },
  {
    id: "energy",
    label: "How was your energy?",
    sub: null,
    type: "single",
    options: ["Locked in", "Decent", "Low", "Drained"],
  },
  {
    id: "alignment",
    label: "Did you do what actually mattered?",
    sub: null,
    type: "single",
    options: ["Yes, I followed through", "Kinda, but not fully", "Avoided what mattered"],
  },
  {
    id: "distraction",
    label: "What pulled you off track most?",
    sub: null,
    type: "single",
    options: ["My phone", "Other people", "My own thoughts", "Nothing — I stayed on track"],
  },
  {
    id: "avoidance",
    label: "What did you avoid doing?",
    sub: null,
    type: "single",
    options: ["The most important task", "A hard conversation", "Taking care of myself", "Nothing — I faced it all"],
  },
  {
    id: "context",
    label: "What was today about?",
    sub: "Optional — pick any",
    type: "multi",
    max: 3,
    optional: true,
    options: ["Study", "Work", "Gym", "Social", "Creative", "Stayed home"],
  },
  {
    id: "note",
    label: "Anything else to add?",
    sub: "Optional",
    type: "text",
    optional: true,
  },
] as const;

type StepId = typeof STEPS[number]["id"];

const EMPTY: StructuredDay = {
  behaviors: [], energy: "", alignment: "",
  distraction: "", avoidance: "", context: [], note: "",
};

// ── Component ─────────────────────────────────────────────────────────────────

export default function StepFlow({
  onSubmit, isLoading, checksUsed, freeLimit,
  mode, onModeChange, canUseBrutalMode, onPaywall,
}: Props) {
  const [stepIndex, setStepIndex] = useState(0);
  const [data, setData] = useState<StructuredDay>(EMPTY);
  const [animating, setAnimating] = useState(false);
  const [direction, setDirection] = useState<"forward" | "back">("forward");

  const remaining = freeLimit - checksUsed;
  const step = STEPS[stepIndex];
  const isLast = stepIndex === STEPS.length - 1;
  const totalVisible = STEPS.length; // for progress bar

  // Current value(s) for this step
  const value = (() => {
    if (step.id === "behaviors") return data.behaviors;
    if (step.id === "context") return data.context;
    if (step.id === "note") return data.note;
    return data[step.id as keyof StructuredDay] as string;
  })();

  function navigate(toIndex: number) {
    setDirection(toIndex > stepIndex ? "forward" : "back");
    setAnimating(true);
    setTimeout(() => {
      setStepIndex(toIndex);
      setAnimating(false);
    }, 180);
  }

  function handleSingleSelect(option: string) {
    const key = step.id as keyof StructuredDay;
    setData(prev => ({ ...prev, [key]: option }));
    // Auto-advance after short delay so user sees selection
    setTimeout(() => navigate(stepIndex + 1), 220);
  }

  function handleMultiToggle(option: string) {
    if (step.id !== "behaviors" && step.id !== "context") return;
    const current = step.id === "behaviors" ? data.behaviors : data.context;
    const max = (step as { max?: number }).max ?? 99;
    let next: string[];
    if (current.includes(option)) {
      next = current.filter(v => v !== option);
    } else {
      if (current.length >= max) return;
      next = [...current, option];
    }
    setData(prev => ({ ...prev, [step.id]: next }));
  }

  function handleNext() {
    if (isLast) {
      onSubmit(data);
    } else {
      navigate(stepIndex + 1);
    }
  }

  function handleSkip() {
    navigate(stepIndex + 1);
  }

  function handleBack() {
    if (stepIndex > 0) navigate(stepIndex - 1);
  }

  // For multi-select: show Next button when ≥1 selected
  const multiHasSelection =
    (step.id === "behaviors" && data.behaviors.length > 0) ||
    (step.id === "context" && data.context.length > 0);

  // ── Styles ──────────────────────────────────────────────────────────────────
  const slideOffset = animating
    ? direction === "forward" ? "12px" : "-12px"
    : "0px";

  const s = {
    wrap: { width: "100%" },

    // Progress
    progressRow: { display: "flex", alignItems: "center", gap: 10, marginBottom: "2rem" },
    progressTrack: { flex: 1, height: 2, background: "rgba(255,255,255,0.06)", borderRadius: 2 },
    progressFill: {
      height: "100%", borderRadius: 2,
      background: "linear-gradient(90deg,#7c3aed,#a855f7)",
      width: `${((stepIndex + 1) / totalVisible) * 100}%`,
      transition: "width 0.3s ease",
    },
    stepCount: { fontSize: 11, color: "#444", letterSpacing: "0.1em", whiteSpace: "nowrap" as const },

    // Step content
    stepWrap: {
      opacity: animating ? 0 : 1,
      transform: `translateY(${slideOffset})`,
      transition: "opacity 0.18s ease, transform 0.18s ease",
    },
    question: {
      fontSize: "clamp(1.1rem,3vw,1.3rem)", fontWeight: 700,
      lineHeight: 1.25, marginBottom: "0.4rem", letterSpacing: "-0.01em",
    },
    sub: { fontSize: 12, color: "#555", marginBottom: "1.25rem" },

    // Options
    optionsGrid: { display: "flex", flexDirection: "column" as const, gap: 8 },
    optionsWrap: { display: "flex", flexWrap: "wrap" as const, gap: 8 },
    option: (selected: boolean) => ({
      width: "100%", padding: "0.8rem 1rem",
      background: selected ? "rgba(168,85,247,0.15)" : "#111",
      border: `1px solid ${selected ? "#a855f7" : "rgba(255,255,255,0.08)"}`,
      borderRadius: 10, color: selected ? "#a855f7" : "#888",
      fontSize: "0.9rem", fontWeight: selected ? 600 : 400,
      cursor: "pointer", fontFamily: "inherit",
      textAlign: "left" as const, transition: "all 0.15s",
      display: "flex", justifyContent: "space-between", alignItems: "center",
    }),
    chip: (selected: boolean) => ({
      padding: "0.5rem 1rem", borderRadius: 100,
      background: selected ? "rgba(168,85,247,0.15)" : "#111",
      border: `1px solid ${selected ? "#a855f7" : "rgba(255,255,255,0.08)"}`,
      color: selected ? "#a855f7" : "#777",
      fontSize: "0.85rem", fontWeight: selected ? 600 : 400,
      cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s",
    }),
    checkmark: { fontSize: 13, color: "#a855f7" },

    // Text input
    textarea: {
      width: "100%", background: "#181818",
      border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10,
      color: "#f0f0f0", fontSize: "0.9rem", lineHeight: 1.6,
      padding: "0.85rem 1rem", resize: "none" as const,
      outline: "none", fontFamily: "inherit", minHeight: 90,
    },

    // Nav row
    navRow: { display: "flex", gap: 8, marginTop: "1.5rem", alignItems: "center" },
    backBtn: {
      padding: "0.7rem 1rem", background: "transparent",
      border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10,
      color: "#555", fontSize: "0.875rem", cursor: "pointer", fontFamily: "inherit",
    },
    nextBtn: {
      flex: 1, padding: "0.8rem",
      background: "linear-gradient(135deg,#7c3aed,#2563eb)",
      border: "none", borderRadius: 10, color: "white",
      fontSize: "0.9rem", fontWeight: 700, cursor: "pointer", fontFamily: "inherit",
    },
    skipBtn: {
      padding: "0.7rem 1rem", background: "transparent", border: "none",
      color: "#444", fontSize: "0.8rem", cursor: "pointer", fontFamily: "inherit",
    },
    submitBtn: (ready: boolean) => ({
      flex: 1, padding: "0.875rem",
      background: mode === "brutal"
        ? "linear-gradient(135deg,#7c3aed,#dc2626)"
        : "linear-gradient(135deg,#7c3aed,#2563eb)",
      border: "none", borderRadius: 10, color: "white",
      fontSize: "1rem", fontWeight: 700,
      cursor: ready ? "pointer" : "not-allowed",
      opacity: ready ? 1 : 0.5, fontFamily: "inherit",
    }),

    // Mode toggle
    modeToggle: {
      display: "flex", gap: 0, background: "#111",
      border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: 10, padding: 4, marginBottom: "1.75rem",
    },
    modeBtn: (active: boolean, brutal?: boolean) => ({
      flex: 1, padding: "0.45rem", border: "none", borderRadius: 8,
      cursor: "pointer", fontSize: "0.8rem", fontWeight: 600, fontFamily: "inherit",
      background: active
        ? brutal ? "linear-gradient(135deg,#7c3aed,#dc2626)" : "#1f1f1f"
        : "transparent",
      color: active ? (brutal ? "white" : "#f0f0f0") : "#555",
      transition: "all 0.2s",
    }),

    // Footer
    footer: { display: "flex", alignItems: "center", justifyContent: "center", gap: 6, marginTop: "1.25rem" },
    dot: (used: boolean) => ({ width: 7, height: 7, borderRadius: "50%", background: used ? "#333" : "#a855f7" }),
    freeText: { fontSize: 11, color: "#444" },
  };

  return (
    <div style={s.wrap}>
      {/* Mode toggle — only on first step */}
      {stepIndex === 0 && (
        <div style={s.modeToggle}>
          <button style={s.modeBtn(mode === "normal")} onClick={() => onModeChange("normal")}>
            Normal
          </button>
          <button
            style={s.modeBtn(mode === "brutal", true)}
            onClick={() => {
              if (!canUseBrutalMode) { onPaywall(); return; }
              onModeChange(mode === "brutal" ? "normal" : "brutal");
            }}
          >
            Brutal 😈
          </button>
        </div>
      )}

      {/* Progress bar */}
      <div style={s.progressRow}>
        {stepIndex > 0 && (
          <button style={{ background: "none", border: "none", color: "#555", cursor: "pointer", padding: "0 4px", fontSize: 16, fontFamily: "inherit" }} onClick={handleBack}>←</button>
        )}
        <div style={s.progressTrack}>
          <div style={s.progressFill} />
        </div>
        <span style={s.stepCount}>{stepIndex + 1}/{totalVisible}</span>
      </div>

      {/* Step content */}
      <div style={s.stepWrap}>
        <p style={s.question}>{step.label}</p>
        {step.sub && <p style={s.sub}>{step.sub}</p>}

        {/* Single select — full width rows, auto-advance */}
        {step.type === "single" && "options" in step && (
          <div style={s.optionsGrid}>
            {step.options.map(opt => {
              const selected = value === opt;
              return (
                <button key={opt} style={s.option(selected)} onClick={() => handleSingleSelect(opt)}>
                  <span>{opt}</span>
                  {selected && <span style={s.checkmark}>✓</span>}
                </button>
              );
            })}
          </div>
        )}

        {/* Multi select — chips for context, rows for behaviors */}
        {step.type === "multi" && "options" in step && (
          <>
            <div style={step.id === "context" ? s.optionsWrap : s.optionsGrid}>
              {step.options.map(opt => {
                const arr = value as string[];
                const selected = arr.includes(opt);
                if (step.id === "context") {
                  return (
                    <button key={opt} style={s.chip(selected)} onClick={() => handleMultiToggle(opt)}>
                      {opt}
                    </button>
                  );
                }
                return (
                  <button key={opt} style={s.option(selected)} onClick={() => handleMultiToggle(opt)}>
                    <span>{opt}</span>
                    {selected && <span style={s.checkmark}>✓</span>}
                  </button>
                );
              })}
            </div>
            <div style={s.navRow}>
              {stepIndex > 0 && <button style={s.backBtn} onClick={handleBack}>←</button>}
              {"optional" in step && step.optional && (
                <button style={s.skipBtn} onClick={handleSkip}>Skip</button>
              )}
              <button
                style={s.nextBtn}
                onClick={handleNext}
                disabled={!multiHasSelection && !("optional" in step && step.optional)}
              >
                {isLast ? "Done" : "Next →"}
              </button>
            </div>
          </>
        )}

        {/* Text input */}
        {step.type === "text" && (
          <>
            <textarea
              style={s.textarea}
              value={data.note}
              onChange={e => setData(prev => ({ ...prev, note: e.target.value }))}
              placeholder="Add more context… (optional)"
              maxLength={300}
              autoFocus
            />
            <div style={s.navRow}>
              {stepIndex > 0 && <button style={s.backBtn} onClick={handleBack}>←</button>}
              <button style={s.skipBtn} onClick={handleSkip}>Skip</button>
              <button
                style={s.submitBtn(!isLoading)}
                onClick={() => onSubmit(data)}
                disabled={isLoading}
              >
                {isLoading ? "Reading…" : mode === "brutal" ? "Expose Me 😈" : "Check My Energy →"}
              </button>
            </div>
          </>
        )}
      </div>

      {/* Free tier dots */}
      <div style={s.footer}>
        <div style={{ display: "flex", gap: 5 }}>
          {Array.from({ length: freeLimit }).map((_, i) => (
            <div key={i} style={s.dot(i < checksUsed)} />
          ))}
        </div>
        <span style={s.freeText}>
          {remaining > 0 ? `${remaining} free check${remaining === 1 ? "" : "s"} today` : "Daily limit reached"}
        </span>
      </div>
    </div>
  );
}