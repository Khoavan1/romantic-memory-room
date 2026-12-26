import React from "react";

export function IntroOverlay({ phase, hint, revealText, onOpenEnvelope, onSkip }) {
  if (phase === "done") return null;

  return (
    <div className={`intro-overlay ${phase !== "envelope" ? "intro-transparent" : ""}`}>
      {phase === "envelope" && (
        <div className="envelope-stage">
          <button className="vintage-envelope" onClick={onOpenEnvelope} aria-label="Mở phong bì">
            <div className="env-back" />
            <div className="env-card">
              <svg viewBox="0 0 120 110" className="env-botanical" aria-hidden="true">
                <path d="M60 102 C58 76 57 54 60 28" stroke="#5d7c5a" strokeWidth="2.4" fill="none" />
                <path d="M60 72 C48 61 38 49 30 34" stroke="#6d8c65" strokeWidth="2" fill="none" />
                <path d="M60 66 C74 56 84 44 90 29" stroke="#6d8c65" strokeWidth="2" fill="none" />
                <ellipse cx="44" cy="52" rx="7" ry="3.5" transform="rotate(-35 44 52)" fill="#7d9a72" />
                <ellipse cx="77" cy="49" rx="7" ry="3.5" transform="rotate(32 77 49)" fill="#8ca77e" />
                <circle cx="60" cy="27" r="11" fill="#d98c97" />
                <circle cx="56" cy="25" r="6.5" fill="#ecc0c7" />
                <circle cx="60" cy="27" r="2.8" fill="#f5e3ad" />
                <circle cx="30" cy="34" r="7.5" fill="#c77180" />
                <circle cx="90" cy="28" r="7" fill="#e5b887" />
              </svg>
            </div>
            <div className="env-left" />
            <div className="env-right" />
            <div className="env-bottom" />
            <div className="env-top" />
            <div className="env-seal" />
          </button>
          <p className="intro-hint">{hint}</p>
        </div>
      )}

      {phase === "blooming" && (
        <button className="reveal-pill-btn" onClick={onSkip}>
          {revealText}
        </button>
      )}
    </div>
  );
}
