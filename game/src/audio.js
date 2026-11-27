// All sound is synthesized with the Web Audio API: no audio files, no network.
// A tiny gobble, jump chirp, pickup blip, thud, knife whistle and a cheerful
// autumn loop built from a few oscillators. Everything is created on first use,
// after a user gesture, so browsers allow it.
const MELODY = [
  // [midi note, beats] — a bouncy little harvest tune in C major.
  [72, 1], [76, 1], [79, 1], [76, 1], [81, 2], [79, 1], [76, 1],
  [74, 1], [76, 1], [79, 1], [81, 1], [79, 2], [76, 1], [74, 1],
  [72, 1], [74, 1], [76, 2], [74, 1], [72, 2], [67, 2],
];
const BEAT_SECONDS = 0.21;

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function createAudio() {
  let context = null;
  let musicGain = null;
  let muted = false;
  let musicTimer = null;
  let melodyIndex = 0;
  let nextNoteTime = 0;

  function ensure() {
    if (context) return true;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return false;
      context = new AudioContext();
      musicGain = context.createGain();
      musicGain.gain.value = 0.05;
      musicGain.connect(context.destination);
    } catch {
      return false;
    }
    return true;
  }

  function tone(freq, duration, type, volume, when = 0, slideTo = null) {
    if (!ensure() || muted) return;
    const start = context.currentTime + when;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), start + duration);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(context.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  function scheduleMelody() {
    if (!context || muted) return;
    while (nextNoteTime < context.currentTime + 0.4) {
      const [note, beats] = MELODY[melodyIndex % MELODY.length];
      const start = Math.max(nextNoteTime, context.currentTime);
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.type = 'triangle';
      osc.frequency.value = midiToFreq(note);
      gain.gain.setValueAtTime(0.9, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + beats * BEAT_SECONDS * 0.95);
      osc.connect(gain);
      gain.connect(musicGain);
      osc.start(start);
      osc.stop(start + beats * BEAT_SECONDS);
      nextNoteTime = start + beats * BEAT_SECONDS;
      melodyIndex += 1;
    }
  }

  return {
    unlock() {
      if (ensure() && context.state === 'suspended') context.resume().catch(() => {});
    },
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      if (musicGain) musicGain.gain.value = muted ? 0 : 0.05;
      return muted;
    },
    startMusic() {
      if (!ensure() || musicTimer) return;
      nextNoteTime = context.currentTime + 0.1;
      melodyIndex = 0;
      musicTimer = window.setInterval(scheduleMelody, 120);
    },
    stopMusic() {
      if (musicTimer) window.clearInterval(musicTimer);
      musicTimer = null;
    },
    jump() {
      tone(520, 0.14, 'sine', 0.16, 0, 880);
    },
    doubleJump() {
      tone(660, 0.12, 'sine', 0.14, 0, 1180);
    },
    dash() {
      tone(300, 0.2, 'sawtooth', 0.08, 0, 900);
    },
    corn() {
      tone(880, 0.09, 'square', 0.07);
      tone(1318, 0.12, 'square', 0.06, 0.07);
    },
    feather() {
      tone(1046, 0.1, 'sine', 0.12);
      tone(1568, 0.16, 'sine', 0.1, 0.08);
    },
    hit() {
      tone(160, 0.25, 'sawtooth', 0.2, 0, 60);
    },
    knife() {
      tone(2400, 0.18, 'sine', 0.05, 0, 700);
    },
    gobble() {
      // Three quick low clucks: the turkey's own voice.
      tone(220, 0.09, 'square', 0.1, 0, 140);
      tone(200, 0.09, 'square', 0.1, 0.12, 130);
      tone(240, 0.14, 'square', 0.1, 0.24, 150);
    },
    stage() {
      tone(523, 0.12, 'triangle', 0.12);
      tone(659, 0.12, 'triangle', 0.12, 0.11);
      tone(784, 0.2, 'triangle', 0.12, 0.22);
    },
    caught() {
      tone(392, 0.3, 'sawtooth', 0.14, 0, 196);
      tone(311, 0.35, 'sawtooth', 0.14, 0.28, 155);
      tone(233, 0.6, 'sawtooth', 0.14, 0.6, 110);
    },
    escaped() {
      [523, 659, 784, 1046].forEach((freq, index) => tone(freq, 0.25, 'triangle', 0.13, index * 0.13));
      tone(1318, 0.5, 'triangle', 0.12, 0.55);
    },
  };
}
