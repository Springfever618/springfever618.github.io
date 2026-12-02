export function roomAudio() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  const key = "evidence-room-audio";
  let muted = false;
  try { muted = localStorage.getItem(key) === "off"; } catch {}
  let context, master, room, noise;
  let active = false;

  function burst(time, frequency, duration, volume, kind) {
    const source = context.createBufferSource();
    source.buffer = noise;
    const filter = context.createBiquadFilter();
    filter.type = kind;
    filter.frequency.value = frequency;
    const envelope = context.createGain();
    envelope.gain.setValueAtTime(.0001, time);
    envelope.gain.exponentialRampToValueAtTime(volume, time + .025);
    envelope.gain.exponentialRampToValueAtTime(.0001, time + duration);
    source.connect(filter).connect(envelope).connect(master);
    source.start(time, Math.random() * 2);
    source.stop(time + duration);
  }

  function start() {
    if (!Audio || muted) return false;
    if (!context) {
      context = new Audio();
      master = context.createGain();
      master.gain.value = .7;
      master.connect(context.destination);
      noise = context.createBuffer(1, context.sampleRate * 5, context.sampleRate);
      const samples = noise.getChannelData(0);
      let grain = 0;
      for (let i = 0; i < samples.length; i++) {
        grain = .84 * grain + .16 * (Math.random() * 2 - 1);
        samples[i] = grain;
      }
      const source = context.createBufferSource();
      source.buffer = noise;
      source.loop = true;
      const filter = context.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 380;
      room = context.createGain();
      room.gain.value = 0;
      source.connect(filter).connect(room).connect(master);
      source.start();
    }
    if (!active) {
      active = true;
      context.resume().catch(() => { active = false; });
    }
    update();
    return true;
  }

  function update() {
    if (!context) return;
    const time = context.currentTime;
    master.gain.setTargetAtTime(muted || document.hidden ? 0 : .7, time, .045);
    room.gain.setTargetAtTime(active && !muted ? .105 : 0, time, .33);
  }
  document.addEventListener("visibilitychange", update);

  return {
    supported: Boolean(Audio),
    get enabled() { return active && !muted; },
    toggle() {
      muted = active && !muted;
      try { localStorage.setItem(key, muted ? "off" : "on"); } catch {}
      if (!muted) start();
      update();
    },
    play(kind) {
      if (!start()) return;
      const time = context.currentTime;
      if (kind === "paper") {
        burst(time, 1250, .23, .15, "bandpass");
        burst(time + .075, 2350, .27, .11, "bandpass");
      } else if (kind === "enter") {
        burst(time, 510, .78, .14, "lowpass");
        burst(time + .32, 178, .24, .48, "lowpass");
        burst(time + .61, 204, .22, .42, "lowpass");
      } else {
        burst(time, 210, .18, .41, "lowpass");
        burst(time + .26, 165, .22, .45, "lowpass");
      }
    },
  };
}
