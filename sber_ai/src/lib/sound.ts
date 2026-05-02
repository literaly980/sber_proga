export function playAchievementSound() {
  try {
    const globalCtx = globalThis as unknown as {
      AudioContext?: typeof AudioContext;
      webkitAudioContext?: typeof AudioContext;
    };
    const AudioContextImpl = globalCtx.AudioContext || globalCtx.webkitAudioContext;
    if (!AudioContextImpl) return;
    const ctx = new AudioContextImpl();
    const o = ctx.createOscillator();
    const gain = ctx.createGain();
    o.type = "sine";
    o.frequency.value = 880;
    gain.gain.value = 0.0001;
    o.connect(gain);
    gain.connect(ctx.destination);
    o.start();
    const now = ctx.currentTime;
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
    o.stop(now + 0.27);
    setTimeout(() => ctx.close().catch(() => undefined), 350);
  } catch {
    // ignore
  }
}
