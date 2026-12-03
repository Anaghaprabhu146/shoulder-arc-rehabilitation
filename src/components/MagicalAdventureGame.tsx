import { useEffect, useRef, useState, type RefObject } from "react";
import type { UseCamera } from "../hooks/useCamera";
import AdventureHud from "./AdventureHud";
import AltitudeProgressTrack from "./AltitudeProgressTrack";
import CameraPip from "./CameraPip";
import CharacterSelection, { HeroPortrait } from "./CharacterSelection";
import MagicalWorldCanvas from "./MagicalWorldCanvas";
import { playQuestCompleteSound } from "./magicalWorld/celebrationAudio";
import type { ShoulderArcAnalytics, ShoulderSide } from "./types";
import "./magicalAdventure.css";

type CountdownStep = 3 | 2 | 1 | "GET READY!";

interface MagicalAdventureGameProps {
  analytics: ShoulderArcAnalytics | null;
  liveAngleRef: RefObject<number>;
  selectedCharacter: string;
  onSelectCharacter: (character: string) => void;
  selectedSide: ShoulderSide;
  onSelectSide: (side: ShoulderSide) => void;
  videoRef: RefObject<HTMLVideoElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  camera: UseCamera;
  isExerciseStarted: boolean;
  isPaused: boolean;
  onTogglePause: () => void;
  onResetExercise: () => void;
  onPlayAgain?: () => void;
  onStartGame: () => void;
}

export default function MagicalAdventureGame({
  analytics,
  liveAngleRef,
  selectedCharacter,
  onSelectCharacter,
  selectedSide,
  onSelectSide,
  videoRef,
  canvasRef,
  camera,
  isExerciseStarted,
  isPaused,
  onTogglePause,
  onResetExercise,
  onPlayAgain,
  onStartGame,
}: MagicalAdventureGameProps) {
  const gameRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showCameraPreview, setShowCameraPreview] = useState(true);
  const [rewardMessage, setRewardMessage] = useState("");
  const [showPostRepCelebration, setShowPostRepCelebration] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [countdownStep, setCountdownStep] = useState<CountdownStep | null>(null);
  const lastRewardedRepRef = useRef(0);
  const questCompleteTriggeredRef = useRef(false);
  const isPausedRef = useRef(isPaused);
  isPausedRef.current = isPaused;
  const countdownTimersRef = useRef<number[]>([]);

  const clearCountdownTimers = () => {
    countdownTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    countdownTimersRef.current = [];
  };

  useEffect(() => clearCountdownTimers, []);

  useEffect(() => {
    if (!isExerciseStarted) {
      clearCountdownTimers();
      setCountdownStep(null);
      questCompleteTriggeredRef.current = false;
    }
  }, [isExerciseStarted]);

  const startVisualCountdown = () => {
    clearCountdownTimers();
    onTogglePause();
    setCountdownStep(3);

    countdownTimersRef.current = [
      window.setTimeout(() => setCountdownStep(2), 800),
      window.setTimeout(() => setCountdownStep(1), 1600),
      window.setTimeout(() => setCountdownStep("GET READY!"), 2400),
      window.setTimeout(() => {
        setCountdownStep(null);
        countdownTimersRef.current = [];
        if (isPausedRef.current) {
          onTogglePause();
        }
      }, 3200),
    ];
  };

  const handleStartWithCountdown = () => {
    // Start exercise & camera inside the direct tap gesture, then hold tracker paused until countdown finishes
    onStartGame();
    startVisualCountdown();
  };

  const handlePlayAgainSession = () => {
    clearCountdownTimers();
    lastRewardedRepRef.current = 0;
    questCompleteTriggeredRef.current = false;
    setRewardMessage("");
    setShowPostRepCelebration(false);
    setShowExitConfirm(false);

    if (onPlayAgain) {
      onPlayAgain();
      startVisualCountdown();
    } else {
      onResetExercise();
    }
  };

  const handleReturnToWelcome = () => {
    clearCountdownTimers();
    lastRewardedRepRef.current = 0;
    questCompleteTriggeredRef.current = false;
    setCountdownStep(null);
    setRewardMessage("");
    setShowPostRepCelebration(false);
    setShowExitConfirm(false);
    onResetExercise();
  };

  const repCount = analytics?.repCount ?? 0;
  const repState = analytics?.repState ?? "resting";
  const targetReps = analytics?.targetReps ?? 10;
  const currentAngle = analytics?.currentAngle ?? 0;
  const holdStage = analytics?.holdStage ?? null;
  const completedHoldStages = analytics?.completedHoldStages ?? [];
  const currentHoldSeconds = analytics?.currentHoldSeconds ?? 0;
  const holdProgressPercent = analytics?.holdProgressPercent ?? 0;
  const isQuestComplete =
    isExerciseStarted && targetReps > 0 && repCount >= targetReps;

  useEffect(() => {
    if (!isQuestComplete) {
      questCompleteTriggeredRef.current = false;
      return;
    }
    if (!questCompleteTriggeredRef.current) {
      questCompleteTriggeredRef.current = true;
      setRewardMessage("");
      playQuestCompleteSound();
    }
  }, [isQuestComplete]);

  // Show star reward toast & synced post-rep celebration only when ShoulderArcTracker increments repCount
  useEffect(() => {
    if (repCount === 0 || !isExerciseStarted) {
      lastRewardedRepRef.current = 0;
      setShowPostRepCelebration(false);
      return;
    }

    if (repCount > lastRewardedRepRef.current) {
      lastRewardedRepRef.current = repCount;
      setShowPostRepCelebration(true);
      if (repCount < targetReps) {
        setRewardMessage(
          `⭐ Amazing! You collected a star! (${repCount}/${targetReps})`,
        );
      }
    }
  }, [repCount, targetReps, isExerciseStarted]);

  useEffect(() => {
    if (!showPostRepCelebration) return;
    if (
      repState === "raising" ||
      holdStage !== null ||
      completedHoldStages.length > 0
    ) {
      setShowPostRepCelebration(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setShowPostRepCelebration(false);
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [showPostRepCelebration, repState, holdStage, completedHoldStages.length]);

  useEffect(() => {
    if (!rewardMessage) return;
    const timer = window.setTimeout(() => setRewardMessage(""), 2200);
    return () => window.clearTimeout(timer);
  }, [rewardMessage]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === gameRef.current);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  useEffect(() => {
    if (!isPaused || !isExerciseStarted) {
      setShowExitConfirm(false);
    }
  }, [isPaused, isExerciseStarted]);

  useEffect(() => {
    if (!showExitConfirm) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowExitConfirm(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showExitConfirm]);

  const handleContinuePlaying = () => {
    setShowExitConfirm(false);
    onTogglePause();
  };

  const handleConfirmExit = () => {
    setShowExitConfirm(false);
    onResetExercise();
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await gameRef.current?.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.error("Fullscreen error:", error);
    }
  };

  return (
    <div className="magical-adventure" ref={gameRef}>
      <MagicalWorldCanvas
        liveAngleRef={liveAngleRef}
        repCount={repCount}
        targetReps={targetReps}
        repState={repState}
        holdStage={holdStage}
        completedHoldStages={completedHoldStages}
        holdProgressPercent={holdProgressPercent}
        selectedCharacter={selectedCharacter}
        isPaused={isPaused}
        isPlaying={isExerciseStarted}
        isPostRepCelebration={showPostRepCelebration}
        isCameraPreviewOpen={showCameraPreview}
      />

      {isExerciseStarted && countdownStep === null && !isQuestComplete && (
        <>
          <AdventureHud
            starsCollected={repCount}
            targetStars={targetReps}
            currentAngle={currentAngle}
            repState={repState}
            holdStage={holdStage}
            completedHoldStages={completedHoldStages}
            currentHoldSeconds={currentHoldSeconds}
            holdProgressPercent={holdProgressPercent}
            isPaused={isPaused}
            isPostRepCelebration={showPostRepCelebration}
            showCameraPreview={showCameraPreview}
            cameraStatus={camera.status}
            isFullscreen={isFullscreen}
            onTogglePause={onTogglePause}
            onReset={onResetExercise}
            onToggleCameraPreview={() => setShowCameraPreview((prev) => !prev)}
            onToggleFullscreen={toggleFullscreen}
          />

          <AltitudeProgressTrack
            currentAngle={currentAngle}
            repState={repState}
            holdStage={holdStage}
            completedHoldStages={completedHoldStages}
            currentHoldSeconds={currentHoldSeconds}
            holdProgressPercent={holdProgressPercent}
            isPaused={isPaused}
            isPostRepCelebration={showPostRepCelebration}
          />
        </>
      )}

      {/* Keep video & canvas mounted so camera.start() and tracking never stop when preview is hidden */}
      <CameraPip
        videoRef={videoRef}
        canvasRef={canvasRef}
        camera={camera}
        selectedSide={selectedSide}
        onSelectSide={onSelectSide}
        isPaused={isPaused}
        visible={isExerciseStarted && countdownStep === null && !isQuestComplete}
        isPreviewOpen={showCameraPreview}
      />

      {rewardMessage &&
        isExerciseStarted &&
        countdownStep === null &&
        !isQuestComplete && (
          <div className="adventure-reward-toast" role="status">
            {rewardMessage}
          </div>
        )}

      {!isExerciseStarted && (
        <CharacterSelection
          selectedCharacter={selectedCharacter}
          onSelectCharacter={onSelectCharacter}
          selectedSide={selectedSide}
          onSelectSide={onSelectSide}
          isFullscreen={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
          onStartAdventure={handleStartWithCountdown}
        />
      )}

      {isExerciseStarted && countdownStep !== null && (
        <div
          className="adventure-overlay countdown-overlay"
          role="status"
          aria-live="assertive"
          aria-label={`Get ready countdown: ${countdownStep}`}
        >
          <div className="adventure-card countdown-card">
            <span className="adventure-badge">Prepare Your Shoulder</span>
            <div className="countdown-hero-wrap">
              <HeroPortrait
                isGirl={selectedCharacter === "super-girl"}
                className="countdown-hero-svg"
              />
            </div>

            <div
              key={String(countdownStep)}
              className={`countdown-ring ${countdownStep === "GET READY!" ? "is-ready" : ""}`}
            >
              <span
                className={
                  countdownStep === "GET READY!"
                    ? "countdown-go"
                    : "countdown-number"
                }
              >
                {countdownStep}
              </span>
            </div>

            <p className="countdown-subtitle">
              {countdownStep === "GET READY!"
                ? `Slowly raise your ${selectedSide === "left" ? "Left" : "Right"} Arm when you see the Cloud Gate!`
                : "Stand or sit comfortably facing your camera."}
            </p>

            <span className={`countdown-camera-pill is-${camera.status}`}>
              {camera.status === "active"
                ? "✓ Camera Ready"
                : camera.status === "error"
                  ? "Camera Check Needed"
                  : "Preparing Camera..."}
            </span>
          </div>
        </div>
      )}

      {isExerciseStarted && isPaused && countdownStep === null && (
        <div className="adventure-overlay">
          {!showExitConfirm ? (
            <div
              className="adventure-card pause-menu-card"
              role="dialog"
              aria-modal="true"
              aria-labelledby="pause-dialog-title"
            >
              <span className="adventure-badge">Resting</span>
              <h2 id="pause-dialog-title" className="adventure-title">
                Adventure <span>Paused</span>
              </h2>
              <p className="adventure-subtitle">
                Take a comfortable breather. Your collected stars ({repCount} /{" "}
                {targetReps}) are safe!
              </p>

              <div className="pause-menu-actions">
                <button
                  type="button"
                  className="adventure-primary-btn pause-resume-btn"
                  onClick={onTogglePause}
                >
                  ▶ Resume Adventure
                </button>

                <div className="pause-menu-secondary">
                  <button
                    type="button"
                    className="adventure-secondary-btn"
                    onClick={onResetExercise}
                  >
                    ↻ Restart
                  </button>

                  <button
                    type="button"
                    className="adventure-secondary-btn adventure-exit-btn"
                    onClick={() => setShowExitConfirm(true)}
                  >
                    ✕ Exit
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div
              className="adventure-card exit-confirm-card"
              role="dialog"
              aria-modal="true"
              aria-labelledby="exit-confirm-title"
            >
              <span className="adventure-badge">Leave Adventure</span>
              <h2 id="exit-confirm-title" className="adventure-title">
                Are you sure you want to leave this <span>adventure?</span>
              </h2>
              <p className="exit-confirm-note">
                Your saved repetition history will be kept safely.
              </p>

              <div className="exit-confirm-actions">
                <button
                  type="button"
                  className="adventure-primary-btn exit-continue-btn"
                  onClick={handleContinuePlaying}
                >
                  Continue Playing
                </button>

                <button
                  type="button"
                  className="adventure-secondary-btn adventure-exit-btn"
                  onClick={handleConfirmExit}
                >
                  Exit Adventure
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {isQuestComplete && !isPaused && countdownStep === null && (
        <div
          className="adventure-overlay quest-complete-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quest-complete-title"
        >
          <div className="quest-confetti-layer" aria-hidden="true">
            <span className="quest-sparkle qs-1">⭐</span>
            <span className="quest-sparkle qs-2">✨</span>
            <span className="quest-sparkle qs-3">🌟</span>
            <span className="quest-sparkle qs-4">⭐</span>
            <span className="quest-sparkle qs-5">✨</span>
            <span className="quest-sparkle qs-6">🌟</span>
          </div>

          <div className="adventure-card quest-complete-card">
            <span className="adventure-badge">🏆 Quest Complete</span>

            <div className="quest-hero-stage" aria-hidden="true">
              <span className="quest-trophy-crown">👑</span>
              <div className="quest-hero-float">
                <HeroPortrait
                  isGirl={selectedCharacter === "super-girl"}
                  className="quest-hero-svg"
                />
              </div>
              <span className="quest-orbit-star os-left">⭐</span>
              <span className="quest-orbit-star os-right">🌟</span>
            </div>

            <h2 id="quest-complete-title" className="adventure-title">
              Adventure <span>Complete!</span>
            </h2>
            <p className="adventure-subtitle">
              Wonderful work! You completed your shoulder exercise adventure!
            </p>

            <div className="quest-summary-grid">
              <div className="quest-stat-card">
                <span className="quest-stat-label">Repetitions</span>
                <strong className="quest-stat-value">
                  {repCount} / {targetReps}
                </strong>
              </div>

              <div className="quest-stat-card is-stars">
                <span className="quest-stat-label">Stars Collected</span>
                <strong className="quest-stat-value">⭐ {repCount}</strong>
              </div>

              <div className="quest-stat-card">
                <span className="quest-stat-label">Exercise Arm</span>
                <strong className="quest-stat-value">
                  {selectedSide === "left" ? "Left Arm" : "Right Arm"}
                </strong>
              </div>
            </div>

            <p className="quest-congrats-note">
              Every cloud gate hold, star canopy hold, and gentle lower was
              saved to your session history.
            </p>

            <div className="quest-complete-actions">
              <button
                type="button"
                className="adventure-primary-btn quest-play-again-btn"
                onClick={handlePlayAgainSession}
              >
                ↻ Play Again
              </button>

              <button
                type="button"
                className="adventure-secondary-btn quest-welcome-btn"
                onClick={handleReturnToWelcome}
              >
                🏠 Return to Welcome
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
