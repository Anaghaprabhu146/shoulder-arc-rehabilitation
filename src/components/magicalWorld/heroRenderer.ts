import { drawStarShape } from "./collectiblesRenderer";
import type { HeroRenderParams } from "./types";

const OUTLINE = "#1e1b4b";

const GIRL_HERO_PALETTE = {
  tunic: "#a855f7",
  tunicShade: "#7e22ce",
  cape: "#f43f5e",
  hat: "#ec4899",
  trim: "#fde047",
  boots: "#db2777",
} as const;

const BOY_HERO_PALETTE = {
  tunic: "#3b82f6",
  tunicShade: "#1d4ed8",
  cape: "#f97316",
  hat: "#2563eb",
  trim: "#fde047",
  boots: "#0284c7",
} as const;

function wrapSpeechLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";

  for (let i = 0; i < words.length; i += 1) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawHeroSpeechBubble(
  ctx: CanvasRenderingContext2D,
  heroX: number,
  heroY: number,
  text: string,
  canvasWidth: number,
  canvasHeight: number,
  holdStage: HeroRenderParams["holdStage"],
  cameraPreviewOpen: boolean,
  alpha: number,
  scale: number,
): void {
  if (alpha <= 0.01) return;

  ctx.save();
  const isMobile = canvasWidth < 600;
  const isTablet = canvasWidth <= 1024;

  ctx.font = isMobile
    ? "700 13.5px system-ui, sans-serif"
    : "700 15.5px system-ui, sans-serif";

  const padX = isMobile ? 12 : 16;
  const padY = isMobile ? 9 : 11;
  const lineHeight = isMobile ? 19 : 22;

  // Position cleanly to the right of the hero with breathing room from arm & hold ring
  const rawX = heroX + (isMobile ? 48 : 68);
  const availableRightW = canvasWidth - rawX - 16;
  const maxBubbleW = isMobile
    ? Math.min(248, Math.max(178, availableRightW))
    : Math.min(350, Math.max(224, availableRightW));

  const lines = wrapSpeechLines(ctx, text, maxBubbleW - padX * 2);

  let widestLine = 0;
  for (let i = 0; i < lines.length; i += 1) {
    widestLine = Math.max(widestLine, ctx.measureText(lines[i]).width);
  }

  const bubbleW = Math.min(maxBubbleW, widestLine + padX * 2);
  const bubbleH = padY * 2 + lines.length * lineHeight;

  // Keep cleanly inside canvas, below top HUD / mobile altitude track and above bottom banner / bottom-right CameraPip
  const isCompact = canvasWidth < 720;
  const bx = Math.max(12, Math.min(rawX, canvasWidth - bubbleW - 14));
  const minTopY = isCompact ? 188 : isTablet ? 114 : 78;
  const bottomReserved = isMobile ? 148 : 130;
  let maxBottomY = Math.max(minTopY, canvasHeight - bottomReserved - bubbleH);

  // Align beside hero's upper torso/head; during 120° magnetic pull, sit lower so the star stays clear
  const idealY =
    holdStage === 120 ? heroY + 32 : heroY - 18 - bubbleH * 0.5;

  if (isCompact && cameraPreviewOpen) {
    const camLeft = canvasWidth - 126 - 14;
    const camTop = canvasHeight - 128 - 162;
    if (bx + bubbleW > camLeft - 6) {
      maxBottomY = Math.max(minTopY, Math.min(maxBottomY, camTop - 10 - bubbleH));
    }
  }

  const by = Math.max(minTopY, Math.min(maxBottomY, idealY));

  const pivotX = bx;
  const pivotY = by + bubbleH * 0.5;

  ctx.globalAlpha = alpha;
  ctx.translate(pivotX, pivotY);
  ctx.scale(scale, scale);
  ctx.translate(-pivotX, -pivotY);

  // Soft shadow behind bubble for clean separation from forest background
  ctx.save();
  ctx.shadowColor = "rgba(15, 23, 42, 0.22)";
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;

  // Light cream background with crisp dark outline
  ctx.fillStyle = "#fffdf5";
  ctx.strokeStyle = "#1e1b4b";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(bx, by, bubbleW, bubbleH, 16);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = "#1e1b4b";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(bx, by, bubbleW, bubbleH, 16);
  ctx.stroke();

  // Left-pointing tail aimed cleanly toward hero head/shoulder without poking face
  const tailY = Math.max(by + 16, Math.min(heroY - 14, by + bubbleH - 16));
  const tipX = Math.max(heroX + (isMobile ? 34 : 46), bx - 13);
  const tipY = Math.max(by + 10, Math.min(heroY - 14, by + bubbleH - 10));

  ctx.fillStyle = "#fffdf5";
  ctx.beginPath();
  ctx.moveTo(bx + 1, tailY - 7);
  ctx.lineTo(tipX, tipY);
  ctx.lineTo(bx + 1, tailY + 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Mask inner border seam between bubble and tail
  ctx.fillRect(bx - 1, tailY - 6, 4, 12);

  // Dark high-contrast text
  ctx.fillStyle = "#0f172a";
  ctx.textBaseline = "middle";
  for (let i = 0; i < lines.length; i += 1) {
    const ly = by + padY + lineHeight * (i + 0.5);
    ctx.fillText(lines[i], bx + padX, ly);
  }
  ctx.restore();
}

export function drawMagicalHero(
  ctx: CanvasRenderingContext2D,
  params: HeroRenderParams,
): void {
  const {
    x,
    y,
    time,
    liftRatio,
    verticalVelocity,
    isGirl,
    repState,
    holdStage,
    holdProgressPercent,
    speechText,
    speechAlpha = 1,
    speechScale = 1,
    canvasWidth,
    canvasHeight,
    cameraPreviewOpen = true,
    celebrationProgress = 0,
  } = params;

  const isCelebrating = celebrationProgress > 0 && celebrationProgress < 1;
  const celWave = isCelebrating ? Math.sin(celebrationProgress * Math.PI) : 0;
  const jumpOffset = isCelebrating ? -celWave * 28 : 0;

  const isResting = repState === "resting" && liftRatio < 0.12 && !isCelebrating;
  const isReaching =
    repState === "raising" || repState === "holding" || liftRatio > 0.25 || isCelebrating;

  // Smooth idle breathing vs gentle airborne hover bob + celebratory hop
  const bobOffset =
    (isResting ? Math.sin(time * 3.1) * 3 : Math.sin(time * 4.6) * 5) +
    jumpOffset;

  // Subtle squash & stretch driven by vertical motion
  const velClamp = Math.max(-1, Math.min(1, verticalVelocity * 0.004));
  const scaleY =
    1 +
    Math.abs(velClamp) * 0.08 +
    (isResting ? Math.sin(time * 3.1) * 0.025 : 0) +
    (isCelebrating ? celWave * 0.07 : 0);
  const scaleX = 1 / Math.sqrt(scaleY);

  // Tilt smoothly into upward flight, or joyful dance sway while celebrating
  const tilt = isCelebrating
    ? Math.sin(celebrationProgress * Math.PI * 3) * 0.24
    : isResting
      ? 0
      : -liftRatio * 0.16 - velClamp * 0.12;

  const palette = isGirl ? GIRL_HERO_PALETTE : BOY_HERO_PALETTE;

  ctx.save();
  ctx.translate(x, y + bobOffset);

  // Soft magical celebration aura & orbiting golden stars after tracker confirms a rep
  if (isCelebrating) {
    ctx.save();
    ctx.fillStyle = `rgba(253, 224, 71, ${(0.32 * celWave).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(0, -4, 54 + celWave * 18, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 5; i += 1) {
      const a = celebrationProgress * Math.PI * 3 + (i * Math.PI * 2) / 5;
      const dist = 40 + celWave * 16;
      drawStarShape(
        ctx,
        Math.cos(a) * dist,
        -6 + Math.sin(a) * dist * 0.75,
        7.5 * celWave,
        3.2 * celWave,
        i % 2 === 0 ? "#fde047" : "#67e8f9",
        OUTLINE,
        a,
      );
    }
    ctx.restore();
  }

  // Hold-stage magic casting ring around hero (driven strictly by analytics holdProgressPercent)
  if (holdStage !== null) {
    const progress = Math.min(Math.max(holdProgressPercent / 100, 0), 1);
    const pulse = 50 + Math.sin(time * 6) * 2.5;

    ctx.beginPath();
    ctx.arc(0, -4, pulse, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, -4, pulse, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
    ctx.strokeStyle = holdStage === 120 ? "#fde047" : "#67e8f9";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.stroke();
  }

  ctx.rotate(tilt);
  ctx.scale(scaleX, scaleY);

  // 1. Magic Star-Cloud Cushion beneath feet
  ctx.save();
  const cloudPulse = 1 + Math.sin(time * 5) * 0.04;
  ctx.scale(cloudPulse, 1);
  ctx.fillStyle = "rgba(186, 230, 253, 0.5)";
  ctx.beginPath();
  ctx.ellipse(0, 32, 31, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#60a5fa";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(-15, 29, 9, 0, Math.PI * 2);
  ctx.arc(0, 27, 12, 0, Math.PI * 2);
  ctx.arc(15, 29, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 2. Flowing Multi-Segment Magical Cape
  const capeLift = isResting ? 2 : 10 + liftRatio * 8;
  const capeWave = Math.sin(time * 7.5) * (isResting ? 3 : 6);
  ctx.fillStyle = palette.cape;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-10, -4);
  ctx.bezierCurveTo(
    -28,
    -2 + capeWave * 0.5,
    -44,
    8 + capeLift * 0.5 + capeWave,
    -46,
    22 + capeLift + capeWave,
  );
  ctx.quadraticCurveTo(-24, 20 + capeLift * 0.3, -8, 15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 3. Little Cartoon Boots (dangling gently in flight)
  const legSwing = isResting ? 0 : Math.sin(time * 7) * 3.5;
  ctx.fillStyle = palette.boots;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(-7, 21 + legSwing * 0.4, 7, 5.5, 0.1, 0, Math.PI * 2);
  ctx.ellipse(8, 21 - legSwing * 0.4, 7, 5.5, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 4. Back Arm (reaching, gliding, or waving in celebration)
  ctx.save();
  const backArmAngle = isCelebrating
    ? -1.85 - Math.sin(celebrationProgress * Math.PI * 6) * 0.35
    : isReaching
      ? -1.25 - Math.sin(time * 5) * 0.08
      : 0.35 + Math.sin(time * 3.1) * 0.1;
  ctx.translate(11, 3);
  ctx.rotate(backArmAngle);
  ctx.fillStyle = palette.tunic;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(0, -4.5, 16, 9, 4.5);
  ctx.fill();
  ctx.stroke();
  // Cute mitten hand
  ctx.fillStyle = "#fde68a";
  ctx.beginPath();
  ctx.arc(16, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 5. Rounded Tunic Body & Golden Belt Trim
  ctx.fillStyle = palette.tunic;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(-17, -6, 34, 26, 13);
  ctx.fill();
  ctx.stroke();

  // Collar / Scarf Accent
  ctx.fillStyle = palette.trim;
  ctx.beginPath();
  ctx.roundRect(-14, -6, 28, 7, 3.5);
  ctx.fill();
  ctx.stroke();

  // Tunic Belt
  ctx.fillStyle = palette.tunicShade;
  ctx.fillRect(-15, 11, 30, 5);
  ctx.fillStyle = palette.trim;
  ctx.beginPath();
  ctx.roundRect(-4, 10, 8, 7, 2);
  ctx.fill();

  // 6. Expressive Cartoon Head
  ctx.fillStyle = "#fef3c7";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(2, -17, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Soft Rosy Cheeks
  ctx.fillStyle = "rgba(244, 114, 182, 0.45)";
  ctx.beginPath();
  ctx.ellipse(-4, -13, 3.6, 2.2, 0, 0, Math.PI * 2);
  ctx.ellipse(13, -13, 3.6, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Natural Blink Cycle (~every 3.4s)
  const blinkCycle = time % 3.4;
  const isBlinking = blinkCycle > 3.22;

  if (isBlinking) {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-2, -18);
    ctx.lineTo(3, -18);
    ctx.moveTo(9, -18);
    ctx.lineTo(14, -18);
    ctx.stroke();
  } else {
    // Large Clear Glossy Cartoon Eyes
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.ellipse(0.5, -18.5, 3.4, 4.4, 0, 0, Math.PI * 2);
    ctx.ellipse(11, -18.5, 3.4, 4.4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eye Specular Sparkles
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(1.6, -20.2, 1.4, 0, Math.PI * 2);
    ctx.arc(12.1, -20.2, 1.4, 0, Math.PI * 2);
    ctx.arc(-0.3, -17.2, 0.7, 0, Math.PI * 2);
    ctx.arc(10.2, -17.2, 0.7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cheerful Mouth (excited open smile when holding/reaching, gentle smile at rest)
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.1;
  ctx.lineCap = "round";
  if (holdStage !== null || isReaching) {
    ctx.fillStyle = "#fb7185";
    ctx.beginPath();
    ctx.arc(6, -12, 4, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(6, -13, 3.8, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  // 7. Pointed Fantasy Explorer Hat with Floppy Tip & Star Crest
  const hatBounce = Math.sin(time * 5.2) * 2;
  ctx.fillStyle = palette.hat;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;

  // Hat Brim
  ctx.beginPath();
  ctx.ellipse(1, -29, 20, 5.5, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hat Cone
  ctx.beginPath();
  ctx.moveTo(-13, -30);
  ctx.quadraticCurveTo(-8, -51, -20, -45 + hatBounce);
  ctx.quadraticCurveTo(4, -55, 14, -30);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Star Badge on Hat
  drawStarShape(ctx, 2, -37, 6, 2.8, "#fde047", OUTLINE, 0);

  // 8. Front Arm (smoothly reaches upward during raise/hold, or happy wave on celebration)
  ctx.save();
  const frontArmAngle = isCelebrating
    ? -2.05 + Math.sin(celebrationProgress * Math.PI * 6) * 0.35
    : isReaching
      ? -1.42 + Math.sin(time * 6) * 0.08
      : 0.48 - Math.sin(time * 3.1) * 0.08;
  ctx.translate(-9, 3);
  ctx.rotate(frontArmAngle);
  ctx.fillStyle = palette.tunic;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-2, -4.5, 16, 9, 4.5);
  ctx.fill();
  ctx.stroke();

  // Front Mitten Hand
  ctx.fillStyle = "#fef3c7";
  ctx.beginPath();
  ctx.arc(14, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();

  if (speechText) {
    drawHeroSpeechBubble(
      ctx,
      x,
      y + bobOffset,
      speechText,
      canvasWidth,
      canvasHeight,
      holdStage,
      cameraPreviewOpen,
      speechAlpha,
      speechScale,
    );
  }
}
