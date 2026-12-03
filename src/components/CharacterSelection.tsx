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

export function HeroPortrait({
  isGirl,
  className = "hero-portrait-svg",
}: {
  isGirl: boolean;
  className?: string;
}) {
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
    <svg className={className} viewBox="0 0 110 110" aria-hidden="true">
      <circle cx="55" cy="58" r="44" fill={palette.glow} fillOpacity="0.26" />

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
      <ellipse
        cx="48"
        cy="48"
        rx="3.5"
        ry="2.2"
        fill="#f472b6"
        fillOpacity="0.5"
      />
      <ellipse
        cx="67"
        cy="48"
        rx="3.5"
        ry="2.2"
        fill="#f472b6"
        fillOpacity="0.5"
      />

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
      <svg className="step-icon-svg" viewBox="0 0 88 64" aria-hidden="true">
        <circle cx="34" cy="36" r="24" fill="#38bdf8" fillOpacity="0.18" />
        {/* Upward motion guide */}
        <path
          d="M 66 50 L 66 15 M 59 23 L 66 14 L 73 23"
          fill="none"
          stroke="#67e8f9"
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Mini hero raising arm */}
        <path
          d="M 24 38 Q 14 42 13 52 Q 22 50 28 46 Z"
          fill="#f97316"
          stroke="#1e1b4b"
          strokeWidth="2"
        />
        <rect
          x="24"
          y="36"
          width="18"
          height="16"
          rx="6"
          fill="#3b82f6"
          stroke="#1e1b4b"
          strokeWidth="2.2"
        />
        <path
          d="M 40 40 L 53 23"
          stroke="#60a5fa"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <circle
          cx="54"
          cy="22"
          r="4"
          fill="#fef3c7"
          stroke="#1e1b4b"
          strokeWidth="2"
        />
        <circle
          cx="33"
          cy="26"
          r="9.5"
          fill="#fef3c7"
          stroke="#1e1b4b"
          strokeWidth="2.2"
        />
        <circle cx="31" cy="25" r="1.6" fill="#1e1b4b" />
        <circle cx="37" cy="25" r="1.6" fill="#1e1b4b" />
        <path
          d="M 31 29 Q 34 32 37 29"
          fill="none"
          stroke="#1e1b4b"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M 22 18 L 44 18 L 32 6 Z"
          fill="#2563eb"
          stroke="#1e1b4b"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (kind === "hold") {
    return (
      <svg className="step-icon-svg" viewBox="0 0 88 64" aria-hidden="true">
        {/* Glowing 3-second cloud halo */}
        <circle
          cx="36"
          cy="34"
          r="25"
          fill="#fde047"
          fillOpacity="0.16"
          stroke="#fde047"
          strokeWidth="2.8"
          strokeDasharray="48 14"
        />
        {/* 3s timer pill */}
        <rect
          x="56"
          y="10"
          width="26"
          height="18"
          rx="9"
          fill="#fde047"
          stroke="#1e1b4b"
          strokeWidth="2"
        />
        <text
          x="69"
          y="22.5"
          textAnchor="middle"
          fill="#1e1b4b"
          fontSize="10.5"
          fontWeight="900"
        >
          3s
        </text>
        {/* Mini hero holding steady */}
        <rect
          x="26"
          y="35"
          width="18"
          height="15"
          rx="6"
          fill="#a855f7"
          stroke="#1e1b4b"
          strokeWidth="2.2"
        />
        <path
          d="M 42 40 L 58 37"
          stroke="#c084fc"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <circle
          cx="59"
          cy="37"
          r="4"
          fill="#fef3c7"
          stroke="#1e1b4b"
          strokeWidth="2"
        />
        <circle
          cx="35"
          cy="25"
          r="9.5"
          fill="#fef3c7"
          stroke="#1e1b4b"
          strokeWidth="2.2"
        />
        <circle cx="33" cy="24" r="1.6" fill="#1e1b4b" />
        <circle cx="39" cy="24" r="1.6" fill="#1e1b4b" />
        <path
          d="M 33 28 Q 36 31 39 28"
          fill="none"
          stroke="#1e1b4b"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M 24 17 L 46 17 L 34 5 Z"
          fill="#ec4899"
          stroke="#1e1b4b"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg className="step-icon-svg" viewBox="0 0 88 64" aria-hidden="true">
      <circle cx="42" cy="34" r="24" fill="#4ade80" fillOpacity="0.16" />
      {/* Hero gliding down toward star */}
      <path
        d="M 38 15 L 55 34 M 48 35 L 57 36 L 56 27"
        fill="none"
        stroke="#86efac"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="16"
        y="24"
        width="16"
        height="14"
        rx="5"
        fill="#3b82f6"
        stroke="#1e1b4b"
        strokeWidth="2"
      />
      <circle
        cx="24"
        cy="16"
        r="8.5"
        fill="#fef3c7"
        stroke="#1e1b4b"
        strokeWidth="2"
      />
      <path
        d="M 15 9 L 33 9 L 24 1 Z"
        fill="#2563eb"
        stroke="#1e1b4b"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Magical Collectible Star */}
      <polygon
        points="67,29 70.5,36.5 79,37.8 73,43.6 74.4,52 67,48 59.6,52 61,43.6 55,37.8 63.5,36.5"
        fill="#fde047"
        stroke="#b45309"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const WELCOME_CLOUDS = [
  { id: 1, cls: "welcome-cloud welcome-cloud-1" },
  { id: 2, cls: "welcome-cloud welcome-cloud-2" },
  { id: 3, cls: "welcome-cloud welcome-cloud-3" },
  { id: 4, cls: "welcome-cloud welcome-cloud-4" },
] as const;

const WELCOME_STARS = [
  { id: 1, left: "8%", top: "14%", delay: "0s", size: 16 },
  { id: 2, left: "18%", top: "68%", delay: "0.7s", size: 12 },
  { id: 3, left: "84%", top: "18%", delay: "0.4s", size: 18 },
  { id: 4, left: "92%", top: "54%", delay: "1.2s", size: 14 },
  { id: 5, left: "6%", top: "42%", delay: "1.6s", size: 13 },
  { id: 6, left: "74%", top: "82%", delay: "0.9s", size: 15 },
  { id: 7, left: "26%", top: "10%", delay: "1.3s", size: 12 },
  { id: 8, left: "89%", top: "80%", delay: "0.3s", size: 14 },
] as const;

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
    <div className="adventure-overlay welcome-overlay">
      {/* Lightweight CSS-only clouds & floating stars over Magical World */}
      <div className="welcome-ambient" aria-hidden="true">
        {WELCOME_CLOUDS.map((cloud) => (
          <svg key={cloud.id} className={cloud.cls} viewBox="0 0 160 68">
            <g fill="rgba(255, 255, 255, 0.85)">
              <circle cx="42" cy="40" r="22" />
              <circle cx="74" cy="28" r="28" />
              <circle cx="108" cy="36" r="22" />
              <circle cx="128" cy="44" r="15" />
              <rect x="40" y="38" width="88" height="22" rx="11" />
            </g>
          </svg>
        ))}

        {WELCOME_STARS.map((star) => (
          <svg
            key={star.id}
            className="welcome-star"
            viewBox="0 0 24 24"
            style={{
              left: star.left,
              top: star.top,
              width: star.size,
              height: star.size,
              animationDelay: star.delay,
            }}
          >
            <path
              d="M12 1 L14.8 9.2 L23 12 L14.8 14.8 L12 23 L9.2 14.8 L1 12 L9.2 9.2 Z"
              fill="#fef08a"
            />
          </svg>
        ))}
      </div>

      <section
        className="adventure-card welcome-card"
        aria-label="Magical Adventure Welcome"
      >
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

        <div className="welcome-title-block">
          <h1 className="adventure-title">
            Magical <span>Adventure</span>
          </h1>
          <p className="adventure-subtitle">
            Raise your arm to guide your magical hero, unlock sky gates, and
            collect shining stars!
          </p>
        </div>

        {/* Three Visible Exercise Instruction Cards */}
        <div className="welcome-section">
          <span className="welcome-section-label">
            How to Play (3 Simple Steps)
          </span>
          <div className="adventure-steps">
            <div className="adventure-step">
              <StepIllustration kind="raise" />
              <span className="step-badge">STEP 1 – RAISE</span>
              <span className="step-copy">Slowly raise your arm.</span>
            </div>

            <div className="adventure-step">
              <StepIllustration kind="hold" />
              <span className="step-badge">STEP 2 – HOLD</span>
              <span className="step-copy">
                Keep your arm steady for 3 seconds.
              </span>
            </div>

            <div className="adventure-step">
              <StepIllustration kind="lower" />
              <span className="step-badge">STEP 3 – LOWER</span>
              <span className="step-copy">
                Slowly lower your arm to collect a star.
              </span>
            </div>
          </div>
        </div>

        {/* Side-by-Side Hero & Shoulder Setup on Desktop/Laptop */}
        <div className="welcome-setup-grid">
          <div className="welcome-section">
            <span className="welcome-section-label">Choose Your Hero</span>
            <div
              className="hero-grid"
              role="radiogroup"
              aria-label="Choose your hero"
            >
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
                    {isSelected && (
                      <span className="hero-selected-tag">✓ Selected</span>
                    )}
                    <div className="hero-portrait-float">
                      <HeroPortrait isGirl={hero.isGirl} />
                    </div>
                    <strong className="hero-card-name">{hero.name}</strong>
                    <span className="hero-card-tagline">{hero.tagline}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="welcome-arm-column">
            <div className="welcome-section">
              <span className="welcome-section-label">
                Choose Your Exercise Arm
              </span>
              <div
                className="shoulder-selector"
                role="radiogroup"
                aria-label="Choose your exercise arm"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={selectedSide === "left"}
                  className={`shoulder-choice-btn ${selectedSide === "left" ? "is-selected" : ""}`}
                  onClick={() => onSelectSide("left")}
                >
                  <span
                    className="shoulder-choice-indicator"
                    aria-hidden="true"
                  >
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
                  <span
                    className="shoulder-choice-indicator"
                    aria-hidden="true"
                  >
                    {selectedSide === "right" ? "✓" : "○"}
                  </span>
                  Right Arm
                </button>
              </div>
            </div>

            <div className="welcome-camera-tip" role="note">
              <span className="camera-tip-icon" aria-hidden="true">
                📷
              </span>
              <span>
                Sit or stand comfortably in front of your camera. Make sure your
                upper body and selected arm are visible.
              </span>
            </div>
          </div>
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
