"use client";

interface Props {
  score: number;
  verdict: string;
}

function getScoreColor(score: number): string {
  if (score >= 75) return "#a855f7";
  if (score >= 55) return "#60a5fa";
  if (score >= 35) return "#f59e0b";
  return "#6b7280";
}

export default function ScoreRing({ score, verdict }: Props) {
  const color = getScoreColor(score);
  const r = 56;
  const cx = 70;
  const cy = 70;
  const circ = 2 * Math.PI * r;
  const filled = (score / 100) * circ;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: "2rem" }}>
      <svg
        width="140"
        height="140"
        style={{ transform: "rotate(-90deg)" }}
        aria-label={`Score: ${score} out of 100`}
      >
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#1f1f1f" strokeWidth="6" />
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeDasharray={`${filled} ${circ - filled}`}
          strokeLinecap="round"
          style={{ transition: "stroke-dasharray 1.2s cubic-bezier(.4,0,.2,1)" }}
        />
      </svg>

      <div style={{ marginTop: "-10px", textAlign: "center" }}>
        <span style={{ fontSize: "3.5rem", fontWeight: 800, lineHeight: 1, letterSpacing: "-0.03em", color }}>
          {score}
        </span>
        <span style={{ fontSize: "1rem", color: "#555", fontWeight: 400 }}>/100</span>
      </div>

      <div
        style={{
          display: "inline-block",
          padding: "0.35rem 1rem",
          borderRadius: "100px",
          fontSize: "0.75rem",
          fontWeight: 700,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          marginTop: "0.75rem",
          background: `${color}22`,
          color,
          border: `1px solid ${color}44`,
        }}
      >
        {verdict}
      </div>
    </div>
  );
}
