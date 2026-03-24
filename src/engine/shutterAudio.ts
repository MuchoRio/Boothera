let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const Ctor = window.AudioContext;
  if (!Ctor) {
    return null;
  }
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctor();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => undefined);
  }
  return sharedAudioCtx;
}

export function playCountdownTick(finalTick = false): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) {
      return;
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(finalTick ? 960 : 720, ctx.currentTime);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  } catch {
    // Audio feedback is optional; ignore browser autoplay blocks.
  }
}

export function playShutterClick(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) {
      return;
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(140, ctx.currentTime + 0.07);
    gain.gain.setValueAtTime(0.14, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.085);
  } catch {
    // Audio feedback is optional; ignore browser autoplay blocks.
  }
}

export function playPrintDeliver(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) {
      return;
    }
    const now = ctx.currentTime;
    const feedOsc = ctx.createOscillator();
    const feedGain = ctx.createGain();
    feedOsc.type = 'sine';
    feedOsc.frequency.setValueAtTime(190, now);
    feedOsc.frequency.exponentialRampToValueAtTime(240, now + 0.32);
    feedGain.gain.setValueAtTime(0.035, now);
    feedGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    feedOsc.connect(feedGain);
    feedGain.connect(ctx.destination);
    feedOsc.start(now);
    feedOsc.stop(now + 0.4);

    const chimeOsc = ctx.createOscillator();
    const chimeGain = ctx.createGain();
    chimeOsc.type = 'triangle';
    chimeOsc.frequency.setValueAtTime(660, now + 0.95);
    chimeGain.gain.setValueAtTime(0.001, now);
    chimeGain.gain.setValueAtTime(0.045, now + 0.95);
    chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 1.18);
    chimeOsc.connect(chimeGain);
    chimeGain.connect(ctx.destination);
    chimeOsc.start(now + 0.95);
    chimeOsc.stop(now + 1.2);
  } catch {
    // Audio feedback is optional; ignore browser autoplay blocks.
  }
}
