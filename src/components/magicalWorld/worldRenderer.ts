import type { WorldCaches, WorldStageParams } from "./types";

export function createWorldCaches(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
): WorldCaches {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
  skyGrad.addColorStop(0, "#172266");
  skyGrad.addColorStop(0.32, "#2a52be");
  skyGrad.addColorStop(0.62, "#4aa4ec");
  skyGrad.addColorStop(0.84, "#97e1fb");
  skyGrad.addColorStop(1, "#dcf7fe");

  const sunX = width * 0.78;
  const sunY = height * 0.22;
  const sunGlowGrad = ctx.createRadialGradient(
    sunX,
    sunY,
    14,
    sunX,
    sunY,
    Math.max(width, height) * 0.4,
  );
  sunGlowGrad.addColorStop(0, "rgba(254, 243, 199, 0.58)");
  sunGlowGrad.addColorStop(0.28, "rgba(253, 224, 71, 0.22)");
  sunGlowGrad.addColorStop(0.62, "rgba(186, 230, 253, 0.08)");
  sunGlowGrad.addColorStop(1, "rgba(253, 224, 71, 0)");

  const horizonMistGrad = ctx.createLinearGradient(
    0,
    height * 0.5,
    0,
    height * 0.8,
  );
  horizonMistGrad.addColorStop(0, "rgba(224, 242, 254, 0)");
  horizonMistGrad.addColorStop(0.6, "rgba(224, 242, 254, 0.16)");
  horizonMistGrad.addColorStop(1, "rgba(199, 210, 254, 0)");

  const farHillGrad = ctx.createLinearGradient(0, height * 0.56, 0, height);
  farHillGrad.addColorStop(0, "#6366f1");
  farHillGrad.addColorStop(1, "#3730a3");

  const midHillGrad = ctx.createLinearGradient(0, height * 0.68, 0, height);
  midHillGrad.addColorStop(0, "#22c55e");
  midHillGrad.addColorStop(1, "#15803d");

  const groundGrad = ctx.createLinearGradient(0, height * 0.85, 0, height);
  groundGrad.addColorStop(0, "#16a34a");
  groundGrad.addColorStop(1, "#14532d");

  return {
    width,
    height,
    skyGrad,
    sunGlowGrad,
    horizonMistGrad,
    farHillGrad,
    midHillGrad,
    groundGrad,
  };
}

function drawPuffyCloud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  alpha = 0.94,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;

  ctx.fillStyle = "rgba(191, 219, 254, 0.72)";
  ctx.beginPath();
  ctx.ellipse(32, 13, 47, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
  ctx.beginPath();
  ctx.arc(0, 4, 22, 0, Math.PI * 2);
  ctx.arc(24, -10, 29, 0, Math.PI * 2);
  ctx.arc(54, -4, 24, 0, Math.PI * 2);
  ctx.arc(70, 6, 17, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawStorybookCastle(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  scale: number,
  time: number,
): void {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);

  ctx.fillStyle = "#6366f1";
  ctx.beginPath();
  ctx.roundRect(-34, -52, 68, 56, 4);
  ctx.fill();

  ctx.fillStyle = "#4f46e5";
  ctx.beginPath();
  ctx.roundRect(-48, -74, 22, 78, 3);
  ctx.roundRect(26, -74, 22, 78, 3);
  ctx.fill();

  ctx.fillStyle = "#818cf8";
  ctx.beginPath();
  ctx.roundRect(-14, -96, 28, 100, 3);
  ctx.fill();

  ctx.fillStyle = "#ec4899";
  const drawRoof = (rx: number, ry: number, rw: number, rh: number) => {
    ctx.beginPath();
    ctx.moveTo(rx - rw, ry);
    ctx.lineTo(rx, ry - rh);
    ctx.lineTo(rx + rw, ry);
    ctx.closePath();
    ctx.fill();
  };
  drawRoof(-37, -74, 15, 26);
  drawRoof(37, -74, 15, 26);
  drawRoof(0, -96, 19, 34);

  const wave = Math.sin(time * 3.5 + x * 0.02) * 3;
  ctx.fillStyle = "#fde047";
  ctx.beginPath();
  ctx.moveTo(0, -130);
  ctx.lineTo(18, -125 + wave);
  ctx.lineTo(0, -120);
  ctx.closePath();
  ctx.fill();

  // Warm arched castle windows + gentle golden sill glow
  ctx.fillStyle = "rgba(254, 240, 138, 0.28)";
  ctx.beginPath();
  ctx.arc(0, -68, 9, 0, Math.PI * 2);
  ctx.arc(-37, -50, 7, 0, Math.PI * 2);
  ctx.arc(37, -50, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#fef08a";
  ctx.beginPath();
  ctx.arc(0, -68, 4.5, 0, Math.PI * 2);
  ctx.arc(-37, -50, 3.5, 0, Math.PI * 2);
  ctx.arc(37, -50, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Warm arched castle doorway
  ctx.fillStyle = "#312e81";
  ctx.beginPath();
  ctx.roundRect(-8, -22, 16, 26, [8, 8, 0, 0]);
  ctx.fill();

  ctx.restore();
}

const TREE_FOLIAGE_EVEN = ["#059669", "#10b981", "#34d399"] as const;
const TREE_FOLIAGE_ODD = ["#0d9488", "#14b8a6", "#5eead4"] as const;

function drawGlowingTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  scale: number,
  variant: number,
  time: number,
): void {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);

  ctx.fillStyle = "#78350f";
  ctx.beginPath();
  ctx.moveTo(-10, 0);
  ctx.quadraticCurveTo(-7, -38, -5, -62);
  ctx.lineTo(6, -62);
  ctx.quadraticCurveTo(8, -38, 12, 0);
  ctx.closePath();
  ctx.fill();

  const foliageColors = variant % 2 === 0 ? TREE_FOLIAGE_EVEN : TREE_FOLIAGE_ODD;

  ctx.fillStyle = foliageColors[0];
  ctx.beginPath();
  ctx.arc(-20, -68, 24, 0, Math.PI * 2);
  ctx.arc(20, -66, 22, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = foliageColors[1];
  ctx.beginPath();
  ctx.arc(0, -86, 30, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = foliageColors[2];
  ctx.beginPath();
  ctx.arc(-6, -94, 15, 0, Math.PI * 2);
  ctx.fill();

  // Luminous fairy fruit / blossom lanterns breathing smoothly
  const pulse = 0.58 + 0.32 * Math.sin(time * 2.1 + variant * 1.9);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = variant % 2 === 0 ? "#fde047" : "#f9a8d4";
  ctx.beginPath();
  ctx.arc(-16, -72, 4.2, 0, Math.PI * 2);
  ctx.arc(14, -76, 4.6, 0, Math.PI * 2);
  ctx.arc(2, -96, 3.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = pulse * 0.25;
  ctx.beginPath();
  ctx.arc(-16, -72, 8, 0, Math.PI * 2);
  ctx.arc(14, -76, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.restore();
}

function drawFloatingIsland(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  time: number,
): void {
  const bob = Math.sin(time * 1.45 + x * 0.01) * 4.5;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);

  // Soft levitation magic aura under island
  ctx.fillStyle = "rgba(125, 211, 252, 0.16)";
  ctx.beginPath();
  ctx.ellipse(0, 24, 48, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  // Floating pebbles hovering gently beneath base
  const pebbleBob = Math.sin(time * 2.1 + x * 0.03) * 2.5;
  ctx.fillStyle = "#8b5cf6";
  ctx.beginPath();
  ctx.arc(-20, 38 + pebbleBob, 4.5, 0, Math.PI * 2);
  ctx.arc(22, 42 - pebbleBob, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Crystal/stone faceted underbelly
  ctx.fillStyle = "#6d28d9";
  ctx.beginPath();
  ctx.moveTo(-56, 0);
  ctx.lineTo(56, 0);
  ctx.lineTo(32, 28);
  ctx.lineTo(4, 44);
  ctx.lineTo(-28, 26);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#8b5cf6";
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(14, 0);
  ctx.lineTo(4, 44);
  ctx.lineTo(-28, 26);
  ctx.closePath();
  ctx.fill();

  // Lush grassy island top
  ctx.fillStyle = "#22c55e";
  ctx.beginPath();
  ctx.roundRect(-62, -10, 124, 16, 8);
  ctx.fill();
  ctx.fillStyle = "#4ade80";
  ctx.beginPath();
  ctx.roundRect(-60, -10, 120, 10, 6);
  ctx.fill();

  // Animated translucent waterfall stream + shimmering flow streaks + base mist
  ctx.fillStyle = "rgba(186, 230, 253, 0.72)";
  ctx.beginPath();
  ctx.roundRect(14, 2, 11, 56, 5.5);
  ctx.fill();

  const streamShift = (time * 28) % 16;
  ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
  ctx.beginPath();
  ctx.roundRect(17, 6 + streamShift * 0.6, 3.2, 14, 2);
  ctx.roundRect(18, 28 + streamShift * 0.6, 2.8, 12, 2);
  ctx.fill();

  const mistPulse = 0.45 + 0.22 * Math.sin(time * 3 + x);
  ctx.fillStyle = `rgba(224, 242, 254, ${mistPulse.toFixed(2)})`;
  ctx.beginPath();
  ctx.arc(15, 57, 6, 0, Math.PI * 2);
  ctx.arc(23, 58, 5, 0, Math.PI * 2);
  ctx.fill();

  // Mini storybook tree & blossom bush atop island
  ctx.fillStyle = "#78350f";
  ctx.fillRect(-26, -24, 5, 16);
  ctx.fillStyle = "#16a34a";
  ctx.beginPath();
  ctx.arc(-28, -26, 11, 0, Math.PI * 2);
  ctx.arc(-18, -28, 10, 0, Math.PI * 2);
  ctx.arc(-23, -35, 11, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#4ade80";
  ctx.beginPath();
  ctx.arc(-42, -12, 7.5, 0, Math.PI * 2);
  ctx.arc(36, -11, 7, 0, Math.PI * 2);
  ctx.fill();

  // Tiny glowing blossom dots
  ctx.fillStyle = "#fde047";
  ctx.beginPath();
  ctx.arc(-27, -33, 2.2, 0, Math.PI * 2);
  ctx.arc(-17, -26, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draws a subtle directional guide arrow near the hero lane to clarify target direction.
 */
function drawDirectionCue(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  direction: "up" | "down",
  color: string,
  timeSec: number,
): void {
  const bob = Math.sin(timeSec * 4) * 4;
  const dir = direction === "up" ? -1 : 1;

  ctx.save();
  ctx.translate(x, y + bob);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Dark outer stroke so arrow stays crisp over bright clouds
  ctx.strokeStyle = "#1e1b4b";
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(0, -11 * dir);
  ctx.lineTo(0, 10 * dir);
  ctx.stroke();

  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, -11 * dir);
  ctx.lineTo(0, 10 * dir);
  ctx.stroke();

  ctx.strokeStyle = "#1e1b4b";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-8, 2 * dir);
  ctx.lineTo(0, 12 * dir);
  ctx.lineTo(8, 2 * dir);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws a legible pill badge for altitude stage labels (90° Cloud Gate / 120° Star Canopy).
 */
function drawStagePillLabel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  bgColor: string,
  textColor: string,
  borderColor: string,
): void {
  ctx.save();
  ctx.font = "800 12.5px system-ui, sans-serif";
  const padX = 10;
  const textW = ctx.measureText(text).width;
  const pillW = textW + padX * 2;
  const pillH = 24;
  const topY = y - pillH - 6;

  ctx.fillStyle = bgColor;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x, topY, pillW, pillH, 999);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + padX, topY + pillH / 2 + 0.5);
  ctx.restore();
}

/**
 * Draws the interactive 90° Cloud Gate arch centered in the hero's vertical lane.
 */
function drawCloudGate(
  ctx: CanvasRenderingContext2D,
  gateX: number,
  y90: number,
  width: number,
  timeSec: number,
  stage: WorldStageParams,
): void {
  const isCompleted =
    stage.completedHoldStages.includes(90) || stage.repState === "completed";
  const isHolding90 = stage.holdStage === 90;
  const isActiveTarget = !isCompleted;
  const progress = isHolding90
    ? Math.min(Math.max(stage.holdProgressPercent / 100, 0), 1)
    : isCompleted
      ? 1
      : 0;
  const pulse = isHolding90
    ? 1 + Math.sin(timeSec * 6.5) * 0.045
    : isActiveTarget
      ? 1 + Math.sin(timeSec * 2.6) * 0.02
      : 1;

  // Subtle horizontal altitude guide line across the sky
  ctx.save();
  ctx.setLineDash([8, 10]);
  ctx.lineWidth = isHolding90 ? 2.8 : isActiveTarget ? 2 : 1.4;
  ctx.strokeStyle = isHolding90
    ? "rgba(103, 232, 249, 0.85)"
    : isCompleted
      ? "rgba(74, 222, 128, 0.52)"
      : "rgba(186, 230, 253, 0.5)";
  ctx.beginPath();
  ctx.moveTo(22, y90);
  ctx.lineTo(width - 22, y90);
  ctx.stroke();
  ctx.restore();

  // Cartoon Cloud Archway around hero lane
  ctx.save();
  ctx.translate(gateX, y90);
  ctx.scale(pulse, pulse);

  // Outer magical portal glow when active target or completed
  if (isHolding90 || isCompleted || isActiveTarget) {
    ctx.fillStyle = isCompleted
      ? "rgba(74, 222, 128, 0.1)"
      : isHolding90
        ? "rgba(103, 232, 249, 0.14)"
        : "rgba(186, 230, 253, 0.08)";
    ctx.beginPath();
    ctx.arc(0, -2, 74, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isCompleted
      ? "rgba(74, 222, 128, 0.16)"
      : isHolding90
        ? "rgba(103, 232, 249, 0.24)"
        : "rgba(103, 232, 249, 0.12)";
    ctx.beginPath();
    ctx.arc(0, 0, 62, Math.PI, 0);
    ctx.lineTo(62, 16);
    ctx.lineTo(-62, 16);
    ctx.closePath();
    ctx.fill();
  }

  // Base glowing portal arch
  ctx.strokeStyle = isCompleted
    ? "rgba(134, 239, 172, 0.85)"
    : isActiveTarget
      ? "rgba(186, 230, 253, 0.78)"
      : "rgba(186, 230, 253, 0.45)";
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(0, 6, 48, Math.PI, 0);
  ctx.stroke();

  // Hold-progress illuminated arch overlay (truth from ShoulderArcTracker)
  if (progress > 0) {
    ctx.strokeStyle = isCompleted ? "#4ade80" : "#22d3ee";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 6, 48, Math.PI, Math.PI + Math.PI * progress);
    ctx.stroke();
  }

  // Fluffy Left & Right Cloud Pillars
  const drawGatePuff = (px: number, py: number) => {
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = isCompleted
      ? "#4ade80"
      : isHolding90 || isActiveTarget
        ? "#22d3ee"
        : "#93c5fd";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(px - 10, py + 2, 11, 0, Math.PI * 2);
    ctx.arc(px + 10, py + 2, 11, 0, Math.PI * 2);
    ctx.arc(px, py - 5, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  };

  drawGatePuff(-48, 8);
  drawGatePuff(48, 8);

  // Orbiting mini sparkles when active
  if (isHolding90) {
    for (let i = 0; i < 4; i += 1) {
      const a = Math.PI + ((timeSec * 1.4 + i * 0.25) % 1) * Math.PI;
      const sx = Math.cos(a) * 48;
      const sy = 6 + Math.sin(a) * 48;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();

  // Subtle upward arrow indicator when Cloud Gate is the active target
  if (isActiveTarget && !isHolding90) {
    drawDirectionCue(ctx, gateX - 72, y90 + 18, "up", "#67e8f9", timeSec);
  }

  // Clean Cloud Gate Pill Label
  drawStagePillLabel(
    ctx,
    18,
    y90,
    isCompleted ? "90° Cloud Gate ✓" : "90° Cloud Gate",
    isCompleted
      ? "rgba(22, 163, 74, 0.9)"
      : isHolding90
        ? "rgba(6, 182, 212, 0.94)"
        : "rgba(15, 23, 55, 0.78)",
    "#ffffff",
    isCompleted ? "#86efac" : "#67e8f9",
  );
}

/**
 * Draws the interactive 120° Star Canopy ribbon and twinkling canopy stars.
 */
function drawStarCanopy(
  ctx: CanvasRenderingContext2D,
  y120: number,
  width: number,
  timeSec: number,
  stage: WorldStageParams,
): void {
  const has90 = stage.completedHoldStages.includes(90);
  const has120 =
    stage.completedHoldStages.includes(120) || stage.repState === "completed";
  const isHolding120 = stage.holdStage === 120;
  const isActiveTarget = has90 && !has120;

  // Soft canopy glow band when active target or completed
  if (isHolding120 || isActiveTarget || has120) {
    ctx.fillStyle = has120
      ? "rgba(74, 222, 128, 0.1)"
      : isHolding120
        ? "rgba(253, 224, 71, 0.18)"
        : "rgba(253, 224, 71, 0.1)";
    ctx.fillRect(0, y120 - 18, width, 36);
  }

  // Gentle scalloped star-canopy ribbon (less prominent while 90° Cloud Gate is still active)
  ctx.save();
  ctx.strokeStyle = has120
    ? "rgba(134, 239, 172, 0.85)"
    : isHolding120 || isActiveTarget
      ? "rgba(253, 224, 71, 0.92)"
      : "rgba(254, 240, 138, 0.28)";
  ctx.lineWidth = isHolding120 ? 3.2 : isActiveTarget ? 2.5 : 1.5;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(22, y120);
  ctx.lineTo(width - 22, y120);
  ctx.stroke();
  ctx.restore();

  // Twinkling canopy star charms along the upper sky line
  const charmCount = 6;
  for (let i = 0; i < charmCount; i += 1) {
    const cx = 140 + ((width - 200) * i) / Math.max(1, charmCount - 1);
    const cy = y120 + Math.sin(timeSec * 2.5 + i * 1.4) * 4;
    const radius = isHolding120 ? 5.5 : isActiveTarget ? 4.4 : 2.8;
    ctx.globalAlpha =
      isHolding120 || isActiveTarget
        ? 0.92
        : has120
          ? 0.75
          : 0.28 + 0.2 * Math.sin(timeSec * 3 + i);
    ctx.fillStyle = has120 ? "#86efac" : "#fde047";
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Subtle directional cue: up toward 120° when active, or down below 90° once 120° is complete
  if (isActiveTarget && !isHolding120) {
    drawDirectionCue(ctx, stage.heroX - 72, y120 + 22, "up", "#fde047", timeSec);
  } else if (stage.completedHoldStages.includes(120)) {
    drawDirectionCue(
      ctx,
      stage.heroX - 72,
      y120 + 40,
      "down",
      "#86efac",
      timeSec,
    );
  }

  drawStagePillLabel(
    ctx,
    18,
    y120,
    has120 ? "120° Star Canopy ✓" : "120° Star Canopy",
    has120
      ? "rgba(22, 163, 74, 0.9)"
      : isHolding120 || isActiveTarget
        ? "rgba(234, 179, 8, 0.95)"
        : "rgba(15, 23, 55, 0.65)",
    isHolding120 || (isActiveTarget && !has120) ? "#0f172a" : "#ffffff",
    has120 ? "#86efac" : isHolding120 || isActiveTarget ? "#fef08a" : "rgba(255,255,255,0.35)",
  );
}

export function drawStorybookWorld(
  ctx: CanvasRenderingContext2D,
  caches: WorldCaches,
  scrollDistance: number,
  timeSec: number,
  stage: WorldStageParams,
): { groundY: number; minY: number; maxY: number; y90: number; y120: number } {
  const { width, height } = caches;
  const isCompactWidth = width < 600;
  const sceneryScale = isCompactWidth ? 0.76 : 1;

  // 1. Layered Sky Backdrop & Warm Fantasy Sun Glow + Gentle Atmospheric Rays
  ctx.fillStyle = caches.skyGrad;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = caches.sunGlowGrad;
  ctx.fillRect(0, 0, width, height);

  const sunX = width * 0.78;
  const sunY = height * 0.22;
  ctx.save();
  ctx.translate(sunX, sunY);
  ctx.rotate(timeSec * 0.04);
  ctx.fillStyle = "rgba(254, 249, 195, 0.065)";
  for (let r = 0; r < 6; r += 1) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-22, -Math.max(width, height) * 0.34);
    ctx.lineTo(22, -Math.max(width, height) * 0.34);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  ctx.fillStyle = "rgba(254, 240, 138, 0.26)";
  ctx.beginPath();
  ctx.arc(sunX, sunY, 38, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(254, 249, 195, 0.9)";
  ctx.beginPath();
  ctx.arc(sunX, sunY, 27, 0, Math.PI * 2);
  ctx.fill();

  // 2. Twinkling Upper-Sky Stars (uses globalAlpha to avoid string allocations)
  ctx.fillStyle = "#ffffe0";
  for (let i = 0; i < 24; i += 1) {
    const sx = ((i * 191 - scrollDistance * 0.04) % width + width) % width;
    const sy = 22 + ((i * 59) % Math.max(70, height * 0.36));
    ctx.globalAlpha = 0.28 + 0.44 * Math.sin(timeSec * 1.6 + i * 1.3);
    ctx.beginPath();
    ctx.arc(sx, sy, 1.3 + (i % 2) * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 3. Far Misty Mountain Range + Closer Silhouette Mountains
  const farMountainBase = height * 0.71;
  ctx.fillStyle = "rgba(129, 140, 248, 0.26)";
  ctx.beginPath();
  ctx.moveTo(0, height);
  const farSpan = width + 480;
  for (let i = -1; i <= 5; i += 1) {
    const peakX =
      ((i * (farSpan / 5) + 90 - scrollDistance * 0.09) % farSpan + farSpan) %
        farSpan -
      160;
    const peakH = (128 + (Math.abs(i) % 3) * 38) * (isCompactWidth ? 0.82 : 1);
    ctx.lineTo(peakX - 150, farMountainBase);
    ctx.lineTo(peakX, farMountainBase - peakH);
    ctx.lineTo(peakX + 150, farMountainBase);
  }
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();

  const mountainBase = height * 0.73;
  ctx.fillStyle = "rgba(99, 102, 241, 0.42)";
  ctx.beginPath();
  ctx.moveTo(0, height);
  const mountainSpan = width + 420;
  for (let i = -1; i <= 5; i += 1) {
    const peakX =
      ((i * (mountainSpan / 5) - scrollDistance * 0.15) % mountainSpan +
        mountainSpan) %
        mountainSpan -
      140;
    const peakH = (108 + (Math.abs(i) % 3) * 40) * (isCompactWidth ? 0.84 : 1);
    ctx.lineTo(peakX - 130, mountainBase);
    ctx.lineTo(peakX, mountainBase - peakH);
    ctx.lineTo(peakX + 130, mountainBase);
  }
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();

  // Soft valley mist separating mountains from closer storybook scenery
  ctx.fillStyle = caches.horizonMistGrad;
  ctx.fillRect(0, height * 0.5, width, height * 0.3);

  // 4. Distant Storybook Castles
  const castleSpan = width + 520;
  for (let i = 0; i < 2; i += 1) {
    const cx =
      ((i * (castleSpan / 2) + 180 - scrollDistance * 0.21) % castleSpan +
        castleSpan) %
        castleSpan -
      120;
    drawStorybookCastle(
      ctx,
      cx,
      height * 0.69,
      (0.78 + i * 0.14) * sceneryScale,
      timeSec,
    );
  }

  // 5. Drifting Puffy Magical Clouds at Two Depths
  const farCloudSpan = width + 360;
  for (let i = 0; i < 4; i += 1) {
    const cx =
      ((i * (farCloudSpan / 4) + 70 - scrollDistance * 0.15) % farCloudSpan +
        farCloudSpan) %
        farCloudSpan -
      160;
    const cy = height * (0.14 + (i % 2) * 0.11);
    drawPuffyCloud(ctx, cx, cy, (0.55 + (i % 2) * 0.12) * sceneryScale, 0.54);
  }

  const cloudSpan = width + 320;
  for (let i = 0; i < 5; i += 1) {
    const cx =
      ((i * (cloudSpan / 5) - scrollDistance * 0.27) % cloudSpan + cloudSpan) %
        cloudSpan -
      160;
    const cy = height * (0.2 + (i % 3) * 0.11);
    drawPuffyCloud(ctx, cx, cy, (0.76 + (i % 2) * 0.22) * sceneryScale, 0.9);
  }

  // 6. Floating Enchanted Islands with Waterfalls & Trees
  const islandSpan = width + 440;
  for (let i = 0; i < 3; i += 1) {
    const ix =
      ((i * (islandSpan / 3) + 120 - scrollDistance * 0.44) % islandSpan +
        islandSpan) %
        islandSpan -
      140;
    const iy = height * (0.43 + (i % 2) * 0.11);
    drawFloatingIsland(
      ctx,
      ix,
      iy,
      (0.72 + (i % 2) * 0.16) * sceneryScale,
      timeSec,
    );
  }

  // 7. Far Rolling Forest Hills
  const farHillY = height * 0.72;
  ctx.fillStyle = caches.farHillGrad;
  ctx.beginPath();
  ctx.moveTo(0, height);
  for (let x = 0; x <= width + 36; x += 36) {
    const wave = Math.sin((x + scrollDistance * 0.38) * 0.007) * 28;
    ctx.lineTo(x, farHillY + wave);
  }
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();

  // 8. Midground Storybook Trees & Emerald Hills
  const midHillY = height * 0.79;
  const treeSpan = width + 300;
  for (let i = 0; i < 6; i += 1) {
    const tx =
      ((i * (treeSpan / 6) - scrollDistance * 0.62) % treeSpan + treeSpan) %
        treeSpan -
      90;
    const ty = midHillY + Math.sin((tx + scrollDistance * 0.62) * 0.011 + 1.1) * 14;
    drawGlowingTree(ctx, tx, ty + 14, 0.8 + (i % 3) * 0.18, i, timeSec);
  }

  ctx.fillStyle = caches.midHillGrad;
  ctx.beginPath();
  ctx.moveTo(0, height);
  for (let x = 0; x <= width + 32; x += 32) {
    const wave = Math.sin((x + scrollDistance * 0.65) * 0.011 + 1.1) * 20;
    ctx.lineTo(x, midHillY + wave);
  }
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();

  // 9. Foreground Meadow Path & Flora
  const groundY = height * 0.87;
  ctx.fillStyle = caches.groundGrad;
  ctx.fillRect(0, groundY, width, height - groundY);

  // Soft sunlit meadow rim & warm cobblestone adventure path
  ctx.fillStyle = "#86efac";
  ctx.fillRect(0, groundY, width, 5);
  ctx.fillStyle = "rgba(254, 243, 199, 0.22)";
  ctx.fillRect(0, groundY + 12, width, 16);

  const propSpan = width + 220;
  for (let i = 0; i < 10; i += 1) {
    const fx =
      ((i * (propSpan / 10) - scrollDistance * 1.15) % propSpan + propSpan) %
        propSpan -
      80;

    if (i % 4 === 0) {
      // Soft stepping stone on path
      ctx.fillStyle = "rgba(254, 249, 195, 0.34)";
      ctx.beginPath();
      ctx.ellipse(fx, groundY + 20, 14, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (i % 3 === 0) {
      ctx.fillStyle = "#15803d";
      ctx.beginPath();
      ctx.arc(fx, groundY + 4, 15, Math.PI, 0);
      ctx.arc(fx + 16, groundY + 4, 11, Math.PI, 0);
      ctx.fill();
    } else if (i % 3 === 1) {
      ctx.fillStyle = "#fef3c7";
      ctx.fillRect(fx - 3, groundY + 12, 6, 12);
      ctx.fillStyle = "#f43f5e";
      ctx.beginPath();
      ctx.arc(fx, groundY + 12, 10, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(fx - 3, groundY + 7, 2, 0, Math.PI * 2);
      ctx.arc(fx + 3, groundY + 9, 1.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const fy = groundY + 18;
      const sway = Math.sin(timeSec * 2.2 + i) * 1.6;
      ctx.strokeStyle = "#166534";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(fx, fy + 10);
      ctx.lineTo(fx + sway, fy - 3);
      ctx.stroke();
      ctx.fillStyle = i % 2 === 0 ? "#fde047" : "#f472b6";
      ctx.beginPath();
      ctx.arc(fx + sway, fy - 5, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(fx + sway, fy - 5, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 10. Interactive 90° Cloud Gate & 120° Star Canopy
  const rawMinY =
    width < 720
      ? Math.min(groundY - 40, height - 134)
      : width < 901
        ? Math.min(groundY - 40, height - 134)
        : groundY - 40;
  const minY = Math.max(140, rawMinY);
  const desiredMaxY =
    width < 720
      ? Math.max(182, height * 0.25)
      : width < 901
        ? Math.max(82, height * 0.14)
        : Math.max(88, height * 0.16);
  const maxY = Math.min(desiredMaxY, Math.max(88, minY - 120));
  const yForAngle = (deg: number) =>
    minY - Math.min(Math.max(deg / stage.maxVisualAngle, 0), 1) * (minY - maxY);

  const y90 = yForAngle(90);
  const y120 = yForAngle(120);

  drawCloudGate(ctx, stage.heroX, y90, width, timeSec, stage);
  drawStarCanopy(ctx, y120, width, timeSec, stage);

  return { groundY, minY, maxY, y90, y120 };
}
