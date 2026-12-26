let ctx: AudioContext | null = null;
let muted = false;

export function setMuted(next: boolean) {
  muted = next;
}

export function unlockAudio() {
  if (muted) return;
  const AC = window.AudioContext;
  if (!ctx) ctx = new AC();
  if (ctx.state === "suspended") void ctx.resume();
}

function tone(freq: number, at: number, dur: number, type: OscillatorType, gain = 0.06) {
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  amp.gain.setValueAtTime(0.0001, at);
  amp.gain.exponentialRampToValueAtTime(gain, at + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start(at);
  osc.stop(at + dur + 0.02);
}

export function blip() {
  unlockAudio();
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  tone(520, t, 0.07, "triangle", 0.05);
  tone(780, t + 0.05, 0.08, "sine", 0.04);
  if (navigator.vibrate) navigator.vibrate(10);
}

export function chimeBingo() {
  unlockAudio();
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const notes = [523, 659, 784, 1046];
  notes.forEach((n, i) => tone(n, t + i * 0.09, 0.22, "triangle", 0.07));
  if (navigator.vibrate) navigator.vibrate([20, 40, 30]);
}
