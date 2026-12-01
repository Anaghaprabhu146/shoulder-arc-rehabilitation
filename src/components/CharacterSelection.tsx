import type { ShoulderSide } from "./types";

interface CharacterSelectionProps {
  selectedCharacter: string;
  onSelectCharacter: (character: string) => void;
  selectedSide: ShoulderSide;
  onSelectSide: (side: ShoulderSide) => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onStartAdventure: () => void;
}

function HeroPortrait({ isGirl }: { isGirl: boolean }) {
  const palette = isGirl
    ? {
        tunic: "#a855f7",
        cape: "#f43f5e",
        hat: "#ec4899",
        glow: "#f9a8d4",
      }
    : {
        tunic: "#3b82f6",
        cape: "#f97316",
        hat: "#2563eb",
        glow: "#93c5fd",
      };

  return (
    <svg
      className="hero-portrait-svg"
      viewBox="0 0 110 110"
      aria-hidden="true"
    >
      <circle cx="55" cy="58" r="44" fill={palette.glow} fillOpacity="0.22" />

      {/* Cape */}
      <path
        d="M 42 58 Q 20 66 18 86 Q 38 82 48 74 Z"
        fill={palette.cape}
        stroke="#1e1b4b"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {/* Cloud cushion */}
      <g fill="#ffffff" stroke="#60a5fa" strokeWidth="2.5">
        <circle cx="40" cy="90" r="8" />
        <circle cx="55" cy="88" r="11" />
        <circle cx="70" cy="90" r="8" />
      </g>

      {/* Tunic body */}
      <rect
        x="38"
        y="56"
        width="34"
        height="26"
        rx="12"
        fill={palette.tunic}
        stroke="#1e1b4b"
        strokeWidth="3"
      />

      {/* Golden collar */}
      <rect
        x="41"
        y="56"
        width="28"
        height="7"
        rx="3.5"
        fill="#fde047"
        stroke="#1e1b4b"
        strokeWidth="2.5"
      />

      {/* Head */}
      <circle
        cx="57"
        cy="44"
        r="17"
        fill="#fef3c7"
        stroke="#1e1b4b"
        strokeWidth="3"
      />

      {/* Cheeks */}
      <ellipse cx="48" cy="48" rx="3.5" ry="2.2" fill="#f472b6" fillOpacity="0.5" />
      <ellipse cx="67" cy="48" rx="3.5" ry="2.2" fill="#f472b6" fillOpacity="0.5" />

      {/* Eyes */}
      <ellipse cx="53" cy="42.5" rx="3.2" ry="4.2" fill="#1e1b4b" />
      <ellipse cx="64" cy="42.5" rx="3.2" ry="4.2" fill="#1e1b4b" />
      <circle cx="54" cy="40.8" r="1.3" fill="#ffffff" />
      <circle cx="65" cy="40.8" r="1.3" fill="#ffffff" />

      {/* Smile */}
      <path
        d="M 53 49 Q 58.5 54 64 49"
        fill="none"
        stroke="#1e1b4b"
        strokeWidth="2.3"
        strokeLinecap="round"
      />

      {/* Hat brim & cone */}
      <ellipse
        cx="56"
        cy="30"
        rx="20"
        ry="5.5"
        transform="rotate(-4 56 30)"
        fill={palette.hat}
        stroke="#1e1b4b"
        strokeWidth="2.8"
      />
      <path
        d="M 42 29 Q 46 8 34 15 Q 58 4 69 29 Z"
        fill={palette.hat}
        stroke="#1e1b4b"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />

      {/* Star emblem */}
      <polygon
        points="57,16 59,20 63,20.5 60,23.5 60.8,27.5 57,25.5 53.2,27.5 54,23.5 51,20.5 55,20"
        fill="#fde047"
        stroke="#1e1b4b"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StepIllustration({ kind }: { kind: "raise" | "hold" | "lower" }) {
  if (kind === "raise") {
    return (
      <svg className="step-icon-svg" viewBox="0 0 44 44" aria-hidden="true">
        <circle cx="22" cy="22" r="20" fill="#38bdf8" fillOpacity="0.22" />
        <path
          d="M 22 32 L 22 13 M 15 20 L 22 12 L 29 20"
          fill="none"
          stroke="#67e8f9"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (kind === "hold") {
    return (
      <svg className="step-icon-svg" viewBox="0 0 44 44" aria-hidden="true">
        <circle cx="22" cy="22" r="20" fill="#fde047" fillOpacity="0.2" />
        <circle
          cx="22"
          cy="22"
          r="12"
          fill="none"
          stroke="#fde047"
          strokeWidth="3.2"
          strokeDasharray="56 18"
        />
        <text x="22" y="26" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="900">
          3s
        </text>
      </svg>
    );
  }
  return (
    <svg className="step-icon-svg" viewBox="0 0 44 44" aria-hidden="true">
      <circle cx="22" cy="22" r="20" fill="#4ade80" fillOpacity="0.22" />
      <path
        d="M 22 12 L 22 30 M 15 23 L 22 31 L 29 23"
        fill="none"
        stroke="#86efac"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const HERO_OPTIONS = [
  {
    id: "super-girl",
    name: "Starlight Sprite",
    tagline: "Rose & Violet Mage",
    isGirl: true,
  },
  {
    id: "super-hero",
    name: "Sky Explorer",
    tagline: "Azure & Ember Adventurer",
    isGirl: false,
  },
] as const;

export default function CharacterSelection({
  selectedCharacter,
  onSelectCharacter,
  selectedSide,
  onSelectSide,
  isFullscreen,
  onToggleFullscreen,
  onStartAdventure,
}: CharacterSelectionProps) {
  return (
    <div className="adventure-overlay">
      <section className="adventure-card welcome-card" aria-label="Magical Adventure Welcome">
        <div className="welcome-header-row">
          <span className="adventure-badge">Shoulder Rehabilitation Game</span>
          <button
            type="button"
            className="hud-btn welcome-fs-btn"
            onClick={onToggleFullscreen}
          >
            {isFullscreen ? "✕ Exit Fullscreen" : "⛶ Fullscreen"}
          </button>
        </div>

        <h1 className="adventure-title">
          Magical <span>Adventure</span>
        </h1>

        <p className="adventure-subtitle">
          Practice gentle shoulder lifts to guide your cartoon hero through an
          enchanted forest, unlock sky gates, and collect magical stars!
        </p>

        {/* Three Illustrated Exercise Instructions */}
        <div className="welcome-section">
          <span className="welcome-section-label">How to Play (3 Easy Steps)</span>
          <div className="adventure-steps">
            <div className="adventure-step">
              <StepIllustration kind="raise" />
              <span className="step-badge">1. RAISE</span>
              <span>Slowly raise your selected arm to guide your hero.</span>
            </div>

            <div className="adventure-step">
              <StepIllustration kind="hold" />
              <span className="step-badge">2. HOLD</span>
              <span>
                Reach the Cloud Gate at 90° and hold for 3 seconds. Then reach
                the Star Canopy at 120° and hold for 3 seconds.
              </span>
            </div>

            <div className="adventure-step">
              <StepIllustration kind="lower" />
              <span className="step-badge">3. LOWER</span>
              <span>
                Slowly lower your arm below 90° to complete the repetition and
                collect a star.
              </span>
            </div>
          </div>
        </div>

        {/* Hero Selection */}
        <div className="welcome-section">
          <span className="welcome-section-label">Choose Your Hero</span>
          <div className="hero-grid" role="radiogroup" aria-label="Choose your hero">
            {HERO_OPTIONS.map((hero) => {
              const isSelected = selectedCharacter === hero.id;
              return (
                <button
                  key={hero.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`hero-card ${isSelected ? "is-selected" : ""}`}
                  onClick={() => onSelectCharacter(hero.id)}
                >
                  {isSelected && <span className="hero-selected-tag">Selected</span>}
                  <HeroPortrait isGirl={hero.isGirl} />
                  <strong className="hero-card-name">{hero.name}</strong>
                  <span className="hero-card-tagline">{hero.tagline}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Left / Right Arm Selection */}
        <div className="welcome-section">
          <span className="welcome-section-label">Choose Your Exercise Arm</span>
          <div className="shoulder-selector" role="radiogroup" aria-label="Choose your exercise arm">
            <button
              type="button"
              role="radio"
              aria-checked={selectedSide === "left"}
              className={`shoulder-choice-btn ${selectedSide === "left" ? "is-selected" : ""}`}
              onClick={() => onSelectSide("left")}
            >
              <span className="shoulder-choice-indicator" aria-hidden="true">
                {selectedSide === "left" ? "✓" : "○"}
              </span>
              Left Arm
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={selectedSide === "right"}
              className={`shoulder-choice-btn ${selectedSide === "right" ? "is-selected" : ""}`}
              onClick={() => onSelectSide("right")}
            >
              <span className="shoulder-choice-indicator" aria-hidden="true">
                {selectedSide === "right" ? "✓" : "○"}
              </span>
              Right Arm
            </button>
          </div>
        </div>

        {/* Simple Camera Positioning Tip */}
        <div className="welcome-camera-tip" role="note">
          <span className="camera-tip-icon" aria-hidden="true">📷</span>
          <span>
            <strong>Camera Setup:</strong> Sit or stand facing your camera so
            your shoulders, raised arm, and hips fit comfortably in view. Camera
            permission starts when you click Start Adventure.
          </span>
        </div>

        <button
          type="button"
          className="adventure-primary-btn welcome-start-btn"
          onClick={onStartAdventure}
        >
          ▶ Start Adventure
        </button>
      </section>
    </div>
  );
}
