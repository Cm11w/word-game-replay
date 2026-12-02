// Local WebAudio blips for SOUND & SENSE: tile picks, law checks, hints and the win/lose
// stingers. No audio files are loaded; every sound is a short oscillator tone. The context is
// created lazily on the first user gesture, as browsers require, and a mute toggle silences it.

export function createAudio() {
  let context = null;
  let muted = false;

  function ensureContext() {
    if (!context) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) context = new AudioCtor();
    }
    if (context && context.state === 'suspended') context.resume();
    return context;
  }

  function tone(frequency, duration, type, volume, delay) {
    if (muted || !context) return;
    const startAt = context.currentTime + (delay || 0);
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type || 'sine';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(volume || 0.06, startAt);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(startAt);
    oscillator.stop(startAt + duration + 0.03);
  }

  function play(kind) {
    ensureContext();
    if (muted || !context) return;
    if (kind === 'select') tone(660, 0.07, 'sine', 0.045, 0);
    else if (kind === 'slot') tone(440, 0.05, 'sine', 0.035, 0);
    else if (kind === 'good') {
      tone(880, 0.12, 'sine', 0.06, 0);
      tone(1318, 0.16, 'sine', 0.05, 0.08);
    } else if (kind === 'bad') {
      tone(196, 0.18, 'sawtooth', 0.04, 0);
      tone(147, 0.2, 'sawtooth', 0.035, 0.05);
    } else if (kind === 'hint') {
      tone(523, 0.1, 'triangle', 0.05, 0);
      tone(784, 0.12, 'triangle', 0.045, 0.07);
    } else if (kind === 'win') {
      [523, 659, 784, 1046].forEach((frequency, step) => tone(frequency, 0.18, 'sine', 0.06, step * 0.09));
    } else if (kind === 'lose') {
      [392, 330, 262].forEach((frequency, step) => tone(frequency, 0.2, 'triangle', 0.05, step * 0.11));
    }
  }

  return {
    play,
    ensure: ensureContext,
    setMuted(value) {
      muted = Boolean(value);
    },
    isMuted() {
      return muted;
    },
  };
}
