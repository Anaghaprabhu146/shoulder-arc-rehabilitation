import type { ShoulderHoldStage, ShoulderRepState } from "./types";

interface AdventureHudProps {
  starsCollected: number;
  targetStars: number;
  currentAngle: number;
  repState: ShoulderRepState;
  holdStage: ShoulderHoldStage;
  completedHoldStages: number[];
  currentHoldSeconds: number;
  holdProgressPercent: number;
  isPaused: boolean;
  isFullscreen: boolean;
  onTogglePause: () => void;
  onReset: () => void;
  onToggleFullscreen: () => void;
}

type StageStatus = "done" | "active" | "upcoming";

interface InstructionGuide {
  icon: string;
  headline: string;
  support: string;
  tone: "ready" | "lift" | "hold90" | "hold120" | "lower" | "done" | "paused";
}

const REQUIRED_HOLD_SECONDS = 3;
const RING_RADIUS = 18;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function getPatientInstruction(
  currentAngle: number,
  repState: ShoulderRepState,
  holdStage: ShoulderHoldStage,
  completedHoldStages: number[],
  isPaused: boolean,
): InstructionGuide {
  if (isPaused) {
    return {
      icon: "⏸",
      headline: "Paused — Take a short rest",
      support: "Press Resume when ready.",
      tone: "paused",
    };
  }

  if (repState === "completed") {
    return {
      icon: "⭐",
      headline: "Amazing! You collected a star!",
      support: "Well done! Ready for the next one.",
      tone: "done",
    };
  }

  const has90 = completedHoldStages.includes(90);
  const has120 = completedHoldStages.includes(120);

  if (holdStage === 90) {
    return {
      icon: "☁️",
      headline: "Hold your arm here for 3 seconds!",
      support: "Great! Keep your arm in this position.",
      tone: "hold90",
    };
  }

  if (holdStage === 120) {
    return {
      icon: "🌟",
      headline: "Hold your arm here for 3 seconds!",
      support: "Great! Keep your arm in this position.",
      tone: "hold120",
    };
  }

  if (has90 && has120) {
    return {
      icon: "⬇️",
      headline: "Slowly lower your arm to collect your star!",
      support: "Bring your arm below 90°.",
      tone: "lower",
    };
  }

  if (has90) {
    return {
      icon: "⬆️",
      headline: "Wonderful! Now reach the Star Canopy!",
      support: "Raise your arm smoothly to 120°.",
      tone: "lift",
    };
  }

  if (repState === "resting") {
    return {
      icon: "💪",
      headline: "Ready? Slowly raise your arm!",
      support: "Lift up to guide your hero.",
      tone: "ready",
    };
  }

  if (currentAngle >= 60) {
    return {
      icon: "☁️",
      headline: "Great! Reach the Cloud Gate!",
      support: "Lift a little higher to 90°.",
      tone: "lift",
    };
  }

  return {
    icon: "⬆️",
    headline: "Slowly raise your arm!",
    support: "Reach up toward the 90° Cloud Gate.",
    tone: "lift",
  };
}

function getStageStatuses(
  repState: ShoulderRepState,
  holdStage: ShoulderHoldStage,
  completedHoldStages: number[],
): { gate90: StageStatus; canopy120: StageStatus; collect: StageStatus } {
  if (repState === "completed") {
    return { gate90: "done", canopy120: "done", collect: "done" };
  }

  const has90 = completedHoldStages.includes(90);
  const has120 = completedHoldStages.includes(120);

  // Highlight only one active stage at a time
  if (has90 && has120) {
    return { gate90: "done", canopy120: "done", collect: "active" };
  }

  if (has90 || holdStage === 120) {
    return { gate90: "done", canopy120: "active", collect: "upcoming" };
  }

  if (
    holdStage === 90 ||
    repState === "raising" ||
    (repState === "holding" && holdStage === null)
  ) {
    return { gate90: "active", canopy120: "upcoming", collect: "upcoming" };
  }

  return { gate90: "upcoming", canopy120: "upcoming", collect: "upcoming" };
}

export default function AdventureHud({
  starsCollected,
  targetStars,
  currentAngle,
  repState,
  holdStage,
  completedHoldStages,
  currentHoldSeconds,
  holdProgressPercent,
  isPaused,
  isFullscreen,
  onTogglePause,
  onReset,
  onToggleFullscreen,
}: AdventureHudProps) {
  const safeProgress = Math.min(Math.max(holdProgressPercent, 0), 100);
  const clampedStars = Math.min(
    Math.max(starsCollected, 0),
    Math.max(targetStars, 0),
  );
  const remainingHoldSeconds = Math.max(
    0,
    REQUIRED_HOLD_SECONDS - currentHoldSeconds,
  );
  const isHoldingTarget = !isPaused && holdStage !== null;
  const ringOffset =
    RING_CIRCUMFERENCE - (safeProgress / 100) * RING_CIRCUMFERENCE;

  const guide = getPatientInstruction(
    currentAngle,
    repState,
    holdStage,
    completedHoldStages,
    isPaused,
  );
  const stages = getStageStatuses(repState, holdStage, completedHoldStages);

  const stageItems: ReadonlyArray<{
    id: string;
    label: string;
    shortLabel: string;
    status: StageStatus;
  }> = [
    {
      id: "gate90",
      label: "Cloud Gate – 90°",
      shortLabel: "90° Gate",
      status: stages.gate90,
    },
    {
      id: "canopy120",
      label: "Star Canopy – 120°",
      shortLabel: "120° Star",
      status: stages.canopy120,
    },
    {
      id: "collect",
      label: "Collect Your Star",
      shortLabel: "Collect",
      status: stages.collect,
    },
  ];

  return (
    <header className="adventure-hud">
      {/* Left: Stars & Live Arm Angle */}
      <div className="adventure-hud-group hud-left-group">
        <div className="hud-pill hud-stars-pill">
          <span className="hud-star-icon" aria-hidden="true">
            ⭐
          </span>
          <div className="hud-metric">
            <span className="hud-metric-label">Stars</span>
            <span className="hud-metric-value">
              {clampedStars} / {targetStars}
            </span>
          </div>
        </div>

        <div className="hud-pill hud-angle-pill">
          <div className="hud-metric">
            <span className="hud-metric-label">Angle</span>
            <span className="hud-metric-value">{Math.round(currentAngle)}°</span>
          </div>
        </div>
      </div>

      {/* Center: Compact Floating Instruction Card & Minimal Stage Indicator */}
      <section
        className={`hud-floating-guide is-${guide.tone} ${isHoldingTarget ? "is-holding-state" : ""}`}
        aria-live="polite"
        aria-label="Exercise instructions"
      >
        <div className="hud-guide-row">
          <div
            className={`hud-guide-badge ${isHoldingTarget ? "is-holding" : ""}`}
            aria-hidden="true"
          >
            {isHoldingTarget ? (
              <svg className="hud-ring-svg" viewBox="0 0 44 44">
                <circle
                  className="hud-ring-track"
                  cx="22"
                  cy="22"
                  r={RING_RADIUS}
                />
                <circle
                  className="hud-ring-progress"
                  cx="22"
                  cy="22"
                  r={RING_RADIUS}
                  transform="rotate(-90 22 22)"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={ringOffset}
                />
                <text x="22" y="26.5" className="hud-ring-text">
                  {remainingHoldSeconds.toFixed(1)}s
                </text>
              </svg>
            ) : (
              <span className="hud-guide-icon">{guide.icon}</span>
            )}
          </div>

          <div key={guide.headline} className="hud-guide-copy">
            <strong className="hud-guide-headline">{guide.headline}</strong>
            <span className="hud-guide-support">{guide.support}</span>
          </div>

          {isHoldingTarget && (
            <div className="hud-hold-countdown" aria-label="Hold timer">
              <strong className="hud-hold-countdown-time">
                {remainingHoldSeconds.toFixed(1)}s
              </strong>
              <span className="hud-hold-countdown-sub">
                {currentHoldSeconds.toFixed(1)} / 3.0s
              </span>
            </div>
          )}
        </div>

        {/* Sleek integrated 3-stage stepper */}
        <div className="hud-stage-stepper" aria-label="Exercise stage progress">
          {stageItems.map((stage, idx) => (
            <div key={stage.id} className="hud-stepper-item">
              {idx > 0 && (
                <span
                  className={`hud-stepper-line ${
                    stage.status !== "upcoming" ? "is-lit" : ""
                  }`}
                  aria-hidden="true"
                />
              )}
              <span className={`hud-stage-pill is-${stage.status}`}>
                <span className="hud-stage-dot" aria-hidden="true">
                  {stage.status === "done" ? "✓" : idx + 1}
                </span>
                <span className="hud-stage-label-full">{stage.label}</span>
                <span className="hud-stage-label-short">
                  {stage.shortLabel}
                </span>
              </span>
            </div>
          ))}
        </div>

        {/* Integrated thin hold progress track (visible during active hold) */}
        {isHoldingTarget && (
          <div className="hud-guide-bar" aria-hidden="true">
            <div
              className="hud-guide-bar-fill"
              style={{ width: `${safeProgress}%` }}
            />
          </div>
        )}
      </section>

      {/* Right: Game Controls */}
      <div className="adventure-hud-group hud-right-group">
        <button
          type="button"
          className="hud-btn hud-btn-pause"
          onClick={onTogglePause}
          aria-label={isPaused ? "Resume game" : "Pause game"}
        >
          <span aria-hidden="true">{isPaused ? "▶" : "⏸"}</span>
          <span className="hud-btn-label">{isPaused ? "Resume" : "Pause"}</span>
        </button>

        <button
          type="button"
          className="hud-btn hud-btn-reset"
          onClick={onReset}
          aria-label="Reset game"
        >
          <span aria-hidden="true">↻</span>
          <span className="hud-btn-label">Reset</span>
        </button>

        <button
          type="button"
          className="hud-btn"
          onClick={onToggleFullscreen}
          aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
        >
          <span aria-hidden="true">{isFullscreen ? "✕" : "⛶"}</span>
          <span className="hud-btn-label">
            {isFullscreen ? "Exit" : "Fullscreen"}
          </span>
        </button>
      </div>
    </header>
  );
}
