"use client";

export default function LoadingSpinner() {
  return (
    <div style={{ textAlign: "center", padding: "4rem 0" }}>
      <div
        style={{
          width: 56,
          height: 56,
          margin: "0 auto 1.5rem",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            border: "2px solid transparent",
            borderTopColor: "#a855f7",
            animation: "spin 0.9s linear infinite",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 6,
            borderRadius: "50%",
            border: "2px solid transparent",
            borderBottomColor: "#60a5fa",
            animation: "spin 1.2s linear infinite reverse",
          }}
        />
      </div>
      <p style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: "0.5rem" }}>
        Reading your energy…
      </p>
      <p style={{ fontSize: "13px", color: "#555" }}>This might hurt a little.</p>
    </div>
  );
}
