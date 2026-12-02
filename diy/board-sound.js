const key = "evidence-room-audio";
let context;
let samples;

export function soundEnabled() {
  try { return localStorage.getItem(key) !== "off"; } catch { return true; }
}

export function toggleSound() {
  const enabled = !soundEnabled();
  try { localStorage.setItem(key, enabled ? "on" : "off"); } catch {}
  if (enabled) playBoardSound("pin");
  return enabled;
}

export function playBoardSound(kind = "pin") {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio || !soundEnabled() || document.hidden) return;
  context ??= new Audio();
  if (context.state === "suspended") context.resume().catch(() => {});
  if (!samples) {
    samples = context.createBuffer(1, Math.ceil(context.sampleRate * .18), context.sampleRate);
    const data = samples.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = 2 * Math.random() - 1;
  }
  const time = context.currentTime;
  const source = context.createBufferSource();
  source.buffer = samples;
  const filter = context.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = kind === "thread" ? 980 : kind === "paper" ? 2400 : 1600;
  filter.Q.value = kind === "thread" ? 10 : 1.25;
  const envelope = context.createGain();
  envelope.gain.setValueAtTime(kind === "paper" ? .20 : .34, time);
  envelope.gain.exponentialRampToValueAtTime(.001, time + (kind === "paper" ? .14 : .075));
  source.connect(filter).connect(envelope).connect(context.destination);
  source.start();
  if (kind === "pin") {
    const oscillator = context.createOscillator();
    const tap = context.createGain();
    oscillator.frequency.setValueAtTime(378, time);
    oscillator.frequency.exponentialRampToValueAtTime(148, time + .055);
    tap.gain.setValueAtTime(.16, time);
    tap.gain.exponentialRampToValueAtTime(.001, time + .065);
    oscillator.connect(tap).connect(context.destination);
    oscillator.start();
    oscillator.stop(time + .07);
  }
}
