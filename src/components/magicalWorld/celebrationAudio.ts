let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function playToneSequence(
  frequencies: readonly number[],
  stepSeconds: number,
  durationSeconds: number,
  peakGain: number,
): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const baseTime = ctx.currentTime + 0.01;

    frequencies.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = baseTime + idx * stepSeconds;
      const end = start + durationSeconds;

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(peakGain, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(end + 0.02);
    });
  } catch {
    // Ignore audio errors if autoplay or hardware audio is blocked
  }
}

export function playStarCelebrationSound(): void {
  // Warm ascending triad chime (C5 - E5 - G5)
  playToneSequence([523.25, 659.25, 783.99], 0.085, 0.28, 0.075);
}

export function playQuestCompleteSound(): void {
  // Celebratory 4-note fanfare (C5 - E5 - G5 - C6)
  playToneSequence([523.25, 659.25, 783.99, 1046.5], 0.1, 0.38, 0.085);
}
