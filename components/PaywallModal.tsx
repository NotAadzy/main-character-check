"use client";

interface Props {
  onClose: () => void;
  onUpgrade?: () => void; 
}

export default function PaywallModal({ onClose, onUpgrade }: Props) {
  return (
    <div
      onClick={() => { onUpgrade?.(); alert("Stripe coming soon — structure is ready!");
}}
      style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.9)",
        display: "flex", alignItems: "center", justifyContent: "center",
        zIndex: 200, padding: "1.5rem",
      }}
    >
      <div style={{
        background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: 20, padding: "2rem 1.5rem", width: "100%", maxWidth: 400, textAlign: "center",
      }}>
        {/* Top gradient bar */}
        <div style={{ height: 2, background: "linear-gradient(90deg,#7c3aed,#2563eb)", borderRadius: 2, marginBottom: "1.5rem" }} />

        <div style={{ fontSize: 32, marginBottom: "0.75rem" }}>😈</div>
        <h2 style={{ fontSize: "1.3rem", fontWeight: 700, marginBottom: "0.5rem", letterSpacing: "-0.02em" }}>
          You've hit your daily limit
        </h2>
        <p style={{ color: "#666", fontSize: "0.9rem", lineHeight: 1.6, marginBottom: "1.75rem" }}>
          Free tier gets 3 checks a day.<br />
          Upgrade to unlock <strong style={{ color: "#f0f0f0" }}>unlimited checks</strong> and <strong style={{ color: "#a855f7" }}>Brutal Mode 😈</strong>
        </p>

        {/* Feature list */}
        {["Unlimited daily checks", "Brutal Mode — zero mercy", "Full history & streak tracking", "Exclusive archetypes"].map((f) => (
          <div key={f} style={{
            display: "flex", alignItems: "center", gap: 10,
            padding: "0.6rem 0", borderBottom: "1px solid rgba(255,255,255,0.05)",
            textAlign: "left", fontSize: "0.875rem", color: "#ccc",
          }}>
            <span style={{ color: "#a855f7", fontSize: 14 }}>✦</span> {f}
          </div>
        ))}

        <button
          style={{
            width: "100%", padding: "0.9rem", marginTop: "1.5rem",
            background: "linear-gradient(135deg,#7c3aed,#2563eb)", border: "none",
            borderRadius: 10, color: "white", fontSize: "1rem", fontWeight: 700,
            cursor: "pointer", fontFamily: "inherit", letterSpacing: "0.01em",
          }}
          onClick={() => alert("Stripe coming soon — structure is ready!")}
        >
          Unlock Everything →
        </button>

        <button
          onClick={onClose}
          style={{ background: "none", border: "none", color: "#444", fontSize: 13, cursor: "pointer", marginTop: "1rem", fontFamily: "inherit" }}
        >
          maybe later
        </button>
      </div>
    </div>
  );
}