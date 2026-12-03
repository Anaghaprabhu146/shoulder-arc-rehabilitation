import type { ShoulderHoldStage, ShoulderRepState } from "./types";

interface AltitudeProgressTrackProps {
  currentAngle: number;
  repState: ShoulderRepState;
  holdStage: ShoulderHoldStage;
  completedHoldStages: number[];
  currentHoldSeconds: number;
  holdProgressPercent: number;
  isPaused: boolean;
  isPostRepCelebration: boolean;
}

const REQUIRED_HOLD_SECONDS = 3;

function CheckpointIllustration({
  kind,
  lit,
}: {
  kind: "start" | "gate" | "canopy";
  lit: boolean;
}) {
  if (kind === "start") {
    return (
      <svg className="altitude-node-svg" viewBox="0 0 32 26" aria-hidden="true">
        <path
          d="M3 21 Q16 12 29 21 Z"
          fill={lit ? "#4ade80" : "#16a34a"}
          stroke="#0f172a"
          strokeWidth="1.6"
        />
        <circle cx="11" cy="14" r="4.5" fill="#ffffff" />
        <circle cx="16.5" cy="12" r="5.5" fill="#ffffff" />
        <circle cx="22" cy="14" r="4" fill="#ffffff" />
      </svg>
    );
  }

  if (kind === "gate") {
    return (
      <svg className="altitude-node-svg" viewBox="0 0 32 26" aria-hidden="true">
        <path
          d="M7 18 A9 9 0 0 1 25 18"
          fill="none"
          stroke={lit ? "#22d3ee" : "#93c5fd"}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <circle cx="7" cy="19" r="4" fill="#ffffff" stroke="#38bdf8" strokeWidth="1.5" />
        <circle cx="25" cy="19" r="4" fill="#ffffff" stroke="#38bdf8" strokeWidth="1.5" />
      </svg>
    );
  }

  return (
    <svg className="altitude-node-svg" viewBox="0 0 32 26" aria-hidden="true">
      <polygon
        points="16,2 19.5,9.5 27.5,10.5 21.5,16 23,24 16,20 9,24 10.5,16 4.5,10.5 12.5,9.5"
        fill={lit ? "#fde047" : "#facc15"}
        stroke="#92400e"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="5" cy="5" r="1.5" fill="#fef08a" />
      <circle cx="27" cy="6" r="1.5" fill="#fef08a" />
    </svg>
  );
}

function getAltitudeGuideLabel(
  repState: ShoulderRepState,
  holdStage: ShoulderHoldStage,
  has90: boolean,
  has120: boolean,
  isPaused: boolean,
  isCelebrating: boolean,
): string {
  if (isPaused) return "Paused";
  if (isCelebrating) return "Star collected!";
  if (has90 && has120) return "Slowly lower your arm";
  if (holdStage === 120) return "Hold steady for 3 seconds";
  if (has90) return "Reach the Star Canopy";
  if (holdStage === 90) return "Hold steady for 3 seconds";
  if (repState === "lowering") return "Slowly lower your arm";
  return "Raise your arm to the Cloud Gate";
}

function computeVisualAltitudePercent(angle: number): number {
  const clamped = Math.max(0, Math.min(120, angle));
  // Piecewise mapping so 0° sits at 0%, 90° Cloud Gate at 50%, and 120° Star Canopy at 100%
  if (clamped <= 90) {
    return (clamped / 90) * 50;
  }
  return 50 + ((clamped - 90) / 30) * 50;
}

export default function AltitudeProgressTrack({
  currentAngle,
  repState,
  holdStage,
  completedHoldStages,
  currentHoldSeconds,
  holdProgressPercent,
  isPaused,
  isPostRepCelebration,
}: AltitudeProgressTrackProps) {
  const has90 = completedHoldStages.includes(90);
  const has120 = completedHoldStages.includes(120);
  const isCelebrating =
    repState === "completed" ||
    (isPostRepCelebration &&
      !has90 &&
      !has120 &&
      holdStage === null &&
      repState !== "raising");

  const statusLabel = getAltitudeGuideLabel(
    repState,
    holdStage,
    has90,
    has120,
    isPaused,
    isCelebrating,
  );

  const fillPct = computeVisualAltitudePercent(currentAngle);
  const remainingHold = Math.max(0, REQUIRED_HOLD_SECONDS - currentHoldSeconds);
  const safeHoldPct = Math.min(Math.max(holdProgressPercent, 0), 100);

  const startDone = repState !== "resting" || has90 || has120 || isCelebrating;
  const gateStatus =
    has90 || isCelebrating
      ? "done"
      : holdStage === 90
        ? "holding"
        : "active";
  const canopyStatus =
    has120 || isCelebrating
      ? "done"
      : holdStage === 120
        ? "holding"
        : has90
          ? "active"
          : "upcoming";

  const nodes = [
    {
      id: "start",
      deg: "0°",
      name: "Starting Point",
      shortName: "Start",
      kind: "start" as const,
      status: startDone ? "done" : "active",
      holdPct: 0,
      holdLabel: "",
    },
    {
      id: "gate",
      deg: "90°",
      name: "Cloud Gate",
      shortName: "Cloud Gate",
      kind: "gate" as const,
      status: gateStatus,
      holdPct: holdStage === 90 ? safeHoldPct : 0,
      holdLabel: holdStage === 90 ? `${remainingHold.toFixed(1)}s` : "",
    },
    {
      id: "canopy",
      deg: "120°",
      name: "Star Canopy",
      shortName: "Star Canopy",
      kind: "canopy" as const,
      status: canopyStatus,
      holdPct: holdStage === 120 ? safeHoldPct : 0,
      holdLabel: holdStage === 120 ? `${remainingHold.toFixed(1)}s` : "",
    },
  ];

  return (
    <aside
      className={`altitude-track ${holdStage !== null ? `is-holding-${holdStage}` : ""}`}
      aria-label="Shoulder altitude progress 0 to 90 to 120 degrees"
    >
      <div className="altitude-track-header">
        <div className="altitude-title-row">
          <span className="altitude-kicker">Altitude</span>
          <span className="altitude-angle-chip">
            {Math.round(currentAngle)}°
          </span>
        </div>
        <span className="altitude-guide-label">{statusLabel}</span>
      </div>

      <div
        className="altitude-track-body"
        style={{ "--altitude-pct": `${fillPct.toFixed(1)}%` } as React.CSSProperties}
      >
        <div className="altitude-rail" aria-hidden="true">
          <div className="altitude-rail-fill" />
          <div className="altitude-rail-orb" />
        </div>

        <div className="altitude-nodes">
          {nodes.map((node) => (
            <div key={node.id} className={`altitude-node is-${node.status}`}>
              <div className="altitude-node-icon">
                <CheckpointIllustration
                  kind={node.kind}
                  lit={node.status === "done" || node.status === "holding" || node.status === "active"}
                />
                {node.status === "done" && (
                  <span className="altitude-node-check" aria-hidden="true">
                    ✓
                  </span>
                )}
              </div>

              <div className="altitude-node-meta">
                <div className="altitude-node-top">
                  <span className="altitude-node-deg">{node.deg}</span>
                  {node.holdLabel && (
                    <span className="altitude-hold-chip">{node.holdLabel}</span>
                  )}
                </div>
                <span className="altitude-node-name-full">{node.name}</span>
                <span className="altitude-node-name-short">
                  {node.shortName}
                </span>
                {node.status === "holding" && (
                  <div className="altitude-hold-bar" aria-hidden="true">
                    <div
                      className="altitude-hold-bar-fill"
                      style={{ width: `${node.holdPct}%` }}
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
