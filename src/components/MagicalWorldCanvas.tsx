import { useEffect, useRef, type RefObject } from "react";
import { playStarCelebrationSound } from "./magicalWorld/celebrationAudio";
import {
  drawMagicalStarCollectible,
  drawMagneticBeam,
  drawStarShape,
  MagicalEffectPool,
} from "./magicalWorld/collectiblesRenderer";
import { drawMagicalHero } from "./magicalWorld/heroRenderer";
import type { WorldCaches } from "./magicalWorld/types";
import {
  createWorldCaches,
  drawStorybookWorld,
} from "./magicalWorld/worldRenderer";
import type { ShoulderHoldStage, ShoulderRepState } from "./types";

interface MagicalWorldCanvasProps {
  liveAngleRef: RefObject<number>;
  repCount: number;
  targetReps?: number;
  repState: ShoulderRepState;
  holdStage: ShoulderHoldStage;
  completedHoldStages: number[];
  holdProgressPercent: number;
  selectedCharacter: string | null;
  isPaused: boolean;
  isPlaying: boolean;
  isPostRepCelebration?: boolean;
  isCameraPreviewOpen?: boolean;
}

function getHeroSpeechText(
  isPlaying: boolean,
  isPaused: boolean,
  repState: ShoulderRepState,
  holdStage: ShoulderHoldStage,
  completedHoldStages: number[],
  repCount: number,
  showPostRepMessage: boolean,
): string | undefined {
  if (!isPlaying || isPaused) return undefined;

  const has90 = completedHoldStages.includes(90);
  const has120 = completedHoldStages.includes(120);

  if (
    repState === "completed" ||
    (repCount > 0 &&
      showPostRepMessage &&
      !has90 &&
      !has120 &&
      holdStage === null &&
      repState !== "raising")
  ) {
    return "Amazing! You collected a star! Let's go again!";
  }

  if (has90 && has120) {
    return "Wonderful! Slowly lower your arm below 90° to collect your star!";
  }

  if (holdStage === 120) {
    return "Excellent! Keep holding steady. You're almost there!";
  }

  if (has90) {
    return "Amazing! Now raise your arm higher to the Star Canopy at 120°!";
  }

  if (holdStage === 90) {
    return "Excellent! Keep your arm steady. You're doing great!";
  }

  return "Slowly raise your arm to the Cloud Gate!";
}

interface FlyingStarFlight {
  active: boolean;
  elapsed: number;
  duration: number;
  startX: number;
  startY: number;
  ctrlX: number;
  ctrlY: number;
  endX: number;
  endY: number;
}

const MAX_VISUAL_ANGLE = 135;

export default function MagicalWorldCanvas({
  liveAngleRef,
  repCount,
  targetReps = 10,
  repState,
  holdStage,
  completedHoldStages,
  holdProgressPercent,
  selectedCharacter,
  isPaused,
  isPlaying,
  isPostRepCelebration = false,
  isCameraPreviewOpen = true,
}: MagicalWorldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const poolRef = useRef<MagicalEffectPool | null>(null);
  if (!poolRef.current) poolRef.current = new MagicalEffectPool();

  const isQuestComplete = targetReps > 0 && repCount >= targetReps;
  const shouldAnimate = isPlaying && !isPaused && !isQuestComplete;

  const stateRef = useRef({
    repCount,
    repState,
    holdStage,
    completedHoldStages,
    holdProgressPercent,
    selectedCharacter,
    isPaused,
    isPlaying,
    isPostRepCelebration,
    isCameraPreviewOpen,
    shouldAnimate,
  });

  stateRef.current = {
    repCount,
    repState,
    holdStage,
    completedHoldStages,
    holdProgressPercent,
    selectedCharacter,
    isPaused,
    isPlaying,
    isPostRepCelebration,
    isCameraPreviewOpen,
    shouldAnimate,
  };

  const prevRepCountRef = useRef(repCount);
  const starPosRef = useRef({ x: 480, y: 180, initialized: false });
  const heroPosRef = useRef({ x: 160, y: 380 });
  const heroCelebrationRef = useRef({ active: false, elapsed: 0, duration: 1.35 });
  const respawnTimerRef = useRef(1);
  const flyingStarRef = useRef<FlyingStarFlight>({
    active: false,
    elapsed: 0,
    duration: 0.72,
    startX: 0,
    startY: 0,
    ctrlX: 0,
    ctrlY: 0,
    endX: 72,
    endY: 36,
  });

  const syncLoopRef = useRef<(() => void) | null>(null);

  // Launch hero celebration, star flight, burst & chime ONLY when ShoulderArcTracker confirms a completed rep
  useEffect(() => {
    if (repCount === 0) {
      prevRepCountRef.current = 0;
      heroCelebrationRef.current.active = false;
      heroCelebrationRef.current.elapsed = 0;
      flyingStarRef.current.active = false;
      respawnTimerRef.current = 1;
      poolRef.current?.clearTransientEffects();
      return;
    }

    if (repCount > prevRepCountRef.current) {
      const origin = starPosRef.current;
      const hero = heroPosRef.current;
      poolRef.current?.spawnCollectionBurst(origin.x, origin.y, 24);
      poolRef.current?.spawnCollectionBurst(hero.x, hero.y - 10, 14);

      heroCelebrationRef.current.active = true;
      heroCelebrationRef.current.elapsed = 0;

      const flight = flyingStarRef.current;
      flight.active = true;
      flight.elapsed = 0;
      flight.duration = 0.78;
      flight.startX = origin.x;
      flight.startY = origin.y;
      flight.endX = 72;
      flight.endY = 36;
      flight.ctrlX = Math.max(84, (origin.x + hero.x) * 0.5);
      flight.ctrlY = Math.min(origin.y, hero.y) - 55;

      starPosRef.current.initialized = false;
      respawnTimerRef.current = -0.35;

      if (targetReps <= 0 || repCount < targetReps) {
        playStarCelebrationSound();
      }
    }

    prevRepCountRef.current = repCount;
  }, [repCount, targetReps]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const pool = poolRef.current;
    if (!canvas || !pool) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let frozenTime = lastTime;
    let scrollDistance = 0;
    let smoothedAngle = liveAngleRef.current;
    let prevHeroY = 0;
    let trailAccumulator = 0;
    let gateSparkleAccumulator = 0;
    let flightTrailAccumulator = 0;
    let lastSpeechText: string | undefined;
    let speechTransition = 1;
    let caches: WorldCaches | null = null;
    const motionQuery =
      typeof window !== "undefined" && window.matchMedia
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;
    let prefersReducedMotion = motionQuery?.matches ?? false;
    const handleMotionChange = (event: MediaQueryListEvent) => {
      prefersReducedMotion = event.matches;
    };
    motionQuery?.addEventListener?.("change", handleMotionChange);

    const renderFrame = (now: number, advanceSimulation: boolean) => {
      if (!caches) return;

      const dt = advanceSimulation
        ? Math.min((now - lastTime) / 1000, 0.05)
        : 0;
      lastTime = now;
      if (advanceSimulation && !prefersReducedMotion) {
        frozenTime = now;
      }

      const { width, height } = caches;
      const timeSec = frozenTime / 1000;
      const snapshot = stateRef.current;
      const heroX =
        width < 600
          ? Math.max(88, width * 0.24)
          : Math.max(96, width * 0.26);

      if (
        advanceSimulation &&
        !prefersReducedMotion &&
        snapshot.isPlaying &&
        !snapshot.isPaused
      ) {
        scrollDistance += dt * 115;
      }

      if (advanceSimulation && !snapshot.isPaused) {
        const targetAngle = liveAngleRef.current;
        smoothedAngle += (targetAngle - smoothedAngle) * Math.min(1, dt * 11);
      }

      const liftRatio = Math.min(
        Math.max(smoothedAngle / MAX_VISUAL_ANGLE, 0),
        1,
      );

      // 1. Storybook Forest, Interactive 90° Cloud Gate & 120° Star Canopy
      const { minY, maxY, y90, y120 } = drawStorybookWorld(
        ctx,
        caches,
        scrollDistance,
        timeSec,
        {
          heroX,
          holdStage: snapshot.holdStage,
          holdProgressPercent: snapshot.holdProgressPercent,
          completedHoldStages: snapshot.completedHoldStages,
          repState: snapshot.repState,
          maxVisualAngle: MAX_VISUAL_ANGLE,
        },
      );

      if (
        advanceSimulation &&
        snapshot.isPlaying &&
        !snapshot.isPaused &&
        snapshot.holdStage === 90
      ) {
        gateSparkleAccumulator += dt;
        if (gateSparkleAccumulator >= 0.09) {
          gateSparkleAccumulator = 0;
          pool.spawnGateSparkle(heroX, y90);
        }
      }

      // 2. Hero Position
      const heroY = minY - liftRatio * (minY - maxY);
      heroPosRef.current.x = heroX;
      heroPosRef.current.y = heroY;
      const verticalVelocity =
        !advanceSimulation || prevHeroY === 0 || dt <= 0
          ? 0
          : (heroY - prevHeroY) / dt;
      if (advanceSimulation) {
        prevHeroY = heroY;
      }
      const isGirl = snapshot.selectedCharacter === "super-girl";

      if (
        advanceSimulation &&
        snapshot.isPlaying &&
        !snapshot.isPaused &&
        (liftRatio > 0.14 || snapshot.holdStage !== null)
      ) {
        trailAccumulator += dt;
        if (trailAccumulator >= 0.055) {
          trailAccumulator = 0;
          pool.spawnTrailSparkle(
            heroX - 18,
            heroY + 18,
            isGirl ? "#f9a8d4" : "#bae6fd",
          );
        }
      }

      // 3. Collectible Magical Star
      const baseStarX =
        width < 600
          ? Math.max(220, width - 68)
          : Math.min(width * 0.62, width - 84);
      const baseStarY = y120 + Math.sin(timeSec * 3.1) * 7;

      let desiredStarX = baseStarX;
      let desiredStarY = baseStarY;

      if (snapshot.holdStage === 120) {
        const pull = Math.min(Math.max(snapshot.holdProgressPercent / 100, 0), 1);
        const pullWeight = 0.35 + pull * 0.65;
        desiredStarX = baseStarX + (heroX + 54 - baseStarX) * pullWeight;
        desiredStarY = baseStarY + (heroY - 14 - baseStarY) * pullWeight;
      }

      if (!starPosRef.current.initialized) {
        starPosRef.current.x = baseStarX;
        starPosRef.current.y = baseStarY;
        starPosRef.current.initialized = true;
      } else if (advanceSimulation) {
        const followRate = Math.min(1, dt * 8);
        starPosRef.current.x += (desiredStarX - starPosRef.current.x) * followRate;
        starPosRef.current.y += (desiredStarY - starPosRef.current.y) * followRate;
      }

      if (advanceSimulation && respawnTimerRef.current < 1) {
        respawnTimerRef.current = Math.min(1, respawnTimerRef.current + dt * 1.8);
      }

      const starAlpha = Math.max(0, Math.min(1, respawnTimerRef.current));
      const starScale = starAlpha > 0 ? 0.45 + 0.55 * starAlpha : 0;

      if (snapshot.holdStage === 120 && starAlpha > 0.2) {
        drawMagneticBeam(
          ctx,
          heroX,
          heroY,
          starPosRef.current.x,
          starPosRef.current.y,
          timeSec,
          Math.min(Math.max(snapshot.holdProgressPercent / 100, 0), 1),
        );
      }

      drawMagicalStarCollectible(
        ctx,
        starPosRef.current.x,
        starPosRef.current.y,
        timeSec,
        snapshot.holdStage,
        snapshot.holdProgressPercent,
        starScale,
        starAlpha,
      );

      // 4. Original Cartoon Hero + Calm Encouragement Bubble
      const speechText = getHeroSpeechText(
        snapshot.isPlaying,
        snapshot.isPaused,
        snapshot.repState,
        snapshot.holdStage,
        snapshot.completedHoldStages,
        snapshot.repCount,
        snapshot.isPostRepCelebration,
      );

      if (speechText !== lastSpeechText) {
        lastSpeechText = speechText;
        speechTransition = speechText ? 0 : 1;
      } else if (advanceSimulation && speechTransition < 1) {
        speechTransition = Math.min(1, speechTransition + dt / 0.22);
      }

      const speechAlpha = advanceSimulation ? speechTransition : 1;
      const speechScale = 0.94 + 0.06 * speechAlpha;

      const heroCelebrate = heroCelebrationRef.current;
      let celebrationProgress = 0;
      if (heroCelebrate.active) {
        if (advanceSimulation) {
          heroCelebrate.elapsed += dt;
        }
        celebrationProgress = Math.min(
          1,
          heroCelebrate.elapsed / heroCelebrate.duration,
        );
        if (advanceSimulation && celebrationProgress >= 1) {
          heroCelebrate.active = false;
          celebrationProgress = 0;
        }
      }

      drawMagicalHero(ctx, {
        x: heroX,
        y: heroY,
        time: timeSec,
        liftRatio,
        verticalVelocity,
        isGirl,
        repState: snapshot.repState,
        holdStage: snapshot.holdStage,
        holdProgressPercent: snapshot.holdProgressPercent,
        speechText,
        speechAlpha,
        speechScale,
        canvasWidth: width,
        canvasHeight: height,
        cameraPreviewOpen: snapshot.isCameraPreviewOpen,
        celebrationProgress,
      });

      // 5. Flying Earned Star Animation
      const flight = flyingStarRef.current;
      if (flight.active) {
        if (advanceSimulation) {
          flight.elapsed += dt;
        }
        const t = Math.min(1, flight.elapsed / flight.duration);
        const inv = 1 - t;
        const fx =
          inv * inv * flight.startX +
          2 * inv * t * flight.ctrlX +
          t * t * flight.endX;
        const fy =
          inv * inv * flight.startY +
          2 * inv * t * flight.ctrlY +
          t * t * flight.endY;

        if (advanceSimulation) {
          flightTrailAccumulator += dt;
          if (flightTrailAccumulator >= 0.03) {
            flightTrailAccumulator = 0;
            pool.spawnTrailSparkle(fx, fy, "#fde047");
          }
        }

        const flyScale = 1.05 - 0.5 * t;
        ctx.save();
        ctx.translate(fx, fy);
        ctx.scale(flyScale, flyScale);
        drawStarShape(ctx, 0, 0, 22, 10, "#fde047", "#b45309", t * Math.PI * 3);
        ctx.restore();

        if (advanceSimulation && t >= 1) {
          flight.active = false;
          pool.spawnCollectionBurst(flight.endX, flight.endY, 12);
        }
      }

      // 6. Pooled Ambient Fireflies, Sparkles & Bursts
      pool.updateAndDraw(
        ctx,
        dt,
        width,
        height,
        timeSec,
        !advanceSimulation || snapshot.isPaused || prefersReducedMotion,
      );
    };

    const tick = (now: number) => {
      if (disposed || !stateRef.current.shouldAnimate) {
        rafId = 0;
        return;
      }
      renderFrame(now, true);
      rafId = requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const syncLoop = () => {
      if (disposed) return;
      if (stateRef.current.shouldAnimate) {
        if (rafId === 0) {
          lastTime = performance.now();
          rafId = requestAnimationFrame(tick);
        }
      } else {
        stopLoop();
        renderFrame(performance.now(), false);
      }
    };

    syncLoopRef.current = syncLoop;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = parent.getBoundingClientRect();
      const cssWidth = Math.max(1, Math.floor(rect.width));
      const cssHeight = Math.max(1, Math.floor(rect.height));

      canvas.width = Math.floor(cssWidth * dpr);
      canvas.height = Math.floor(cssHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      caches = createWorldCaches(ctx, cssWidth, cssHeight);
      pool.seedFireflies(cssWidth, cssHeight);

      if (!stateRef.current.shouldAnimate) {
        renderFrame(performance.now(), false);
      }
    };

    resize();
    syncLoop();

    const observer = new ResizeObserver(resize);
    if (canvas.parentElement) observer.observe(canvas.parentElement);

    return () => {
      disposed = true;
      syncLoopRef.current = null;
      stopLoop();
      observer.disconnect();
      motionQuery?.removeEventListener?.("change", handleMotionChange);
    };
  }, [liveAngleRef]);

  useEffect(() => {
    syncLoopRef.current?.();
  }, [shouldAnimate, selectedCharacter]);

  return <canvas ref={canvasRef} className="magical-world-canvas" />;
}
