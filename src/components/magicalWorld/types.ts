import type { ShoulderHoldStage, ShoulderRepState } from "../types";

export interface HeroRenderParams {
  x: number;
  y: number;
  time: number;
  liftRatio: number;
  verticalVelocity: number;
  isGirl: boolean;
  repState: ShoulderRepState;
  holdStage: ShoulderHoldStage;
  holdProgressPercent: number;
  speechText?: string;
  speechAlpha?: number;
  speechScale?: number;
  canvasWidth: number;
  canvasHeight: number;
  cameraPreviewOpen?: boolean;
  celebrationProgress?: number;
}

export interface WorldCaches {
  width: number;
  height: number;
  skyGrad: CanvasGradient;
  sunGlowGrad: CanvasGradient;
  horizonMistGrad: CanvasGradient;
  farHillGrad: CanvasGradient;
  midHillGrad: CanvasGradient;
  groundGrad: CanvasGradient;
}

export interface WorldStageParams {
  heroX: number;
  holdStage: ShoulderHoldStage;
  holdProgressPercent: number;
  completedHoldStages: number[];
  repState: ShoulderRepState;
  maxVisualAngle: number;
}
