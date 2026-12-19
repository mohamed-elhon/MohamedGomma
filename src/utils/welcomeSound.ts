import { WelcomeSoundConfig } from '../types';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Play a synthesized tone with envelope and filter
 */
function playTone(
  ctx: AudioContext,
  freq: number,
  startTime: number,
  duration: number,
  gainValue: number,
  type: OscillatorType = 'sine',
  pan: number = 0
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(3200, startTime);
  filter.frequency.exponentialRampToValueAtTime(800, startTime + duration);

  // Attack and decay envelope
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(gainValue, startTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  // Panning if supported
  if (ctx.createStereoPanner) {
    const panner = ctx.createStereoPanner();
    panner.pan.setValueAtTime(pan, startTime);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(panner);
    panner.connect(ctx.destination);
  } else {
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
  }

  osc.start(startTime);
  osc.stop(startTime + duration);
}

/**
 * Synthesize Calm Zen Chime (نغمة رنين زن هادئة كريستالية)
 */
function synthesizeZenChime(ctx: AudioContext, volume: number) {
  const now = ctx.currentTime + 0.05;
  const notes = [
    { f: 528, pan: -0.2, dur: 2.2, gain: 0.35 * volume }, // Solfeggio 528Hz (Harmonic Love Frequency)
    { f: 660, pan: 0.2, dur: 2.0, gain: 0.28 * volume },
    { f: 792, pan: -0.1, dur: 2.4, gain: 0.22 * volume },
    { f: 1056, pan: 0.1, dur: 2.6, gain: 0.15 * volume },
  ];

  notes.forEach((n, idx) => {
    playTone(ctx, n.f, now + idx * 0.08, n.dur, n.gain, 'sine', n.pan);
  });
}

/**
 * Synthesize Soft Marimba & Harp Arpeggio (ماريمبا وقيثارة ناعمة دافئة)
 */
function synthesizeMarimba(ctx: AudioContext, volume: number) {
  const now = ctx.currentTime + 0.05;
  const notes = [
    { f: 523.25, pan: -0.25, dur: 1.4, gain: 0.4 * volume }, // C5
    { f: 659.25, pan: -0.1, dur: 1.5, gain: 0.35 * volume }, // E5
    { f: 783.99, pan: 0.1, dur: 1.6, gain: 0.35 * volume }, // G5
    { f: 987.77, pan: 0.25, dur: 1.8, gain: 0.3 * volume }, // B5
    { f: 1046.5, pan: 0.0, dur: 2.0, gain: 0.25 * volume }, // C6
  ];

  notes.forEach((n, idx) => {
    // Primary sine body
    playTone(ctx, n.f, now + idx * 0.055, n.dur, n.gain, 'sine', n.pan);
    // Subtle triangle overtone for warm acoustic resonance
    playTone(ctx, n.f * 2, now + idx * 0.055, n.dur * 0.5, n.gain * 0.25, 'triangle', n.pan);
  });
}

/**
 * Synthesize Modern Tech Shimmer (شيمر تكنولوجي عصري أنيق)
 */
function synthesizeModern(ctx: AudioContext, volume: number) {
  const now = ctx.currentTime + 0.05;
  const notes = [
    { f: 587.33, pan: -0.2, dur: 1.5, gain: 0.35 * volume }, // D5
    { f: 880.0, pan: 0.2, dur: 1.6, gain: 0.3 * volume },  // A5
    { f: 1174.66, pan: -0.1, dur: 1.8, gain: 0.25 * volume }, // D6
    { f: 1479.98, pan: 0.1, dur: 2.2, gain: 0.2 * volume },  // F#6
  ];

  notes.forEach((n, idx) => {
    playTone(ctx, n.f, now + idx * 0.07, n.dur, n.gain, 'sine', n.pan);
  });
}

/**
 * Synthesize Ambient Warm Bloom (ازدهار تناغمي محيطي دافئ)
 */
function synthesizeAmbient(ctx: AudioContext, volume: number) {
  const now = ctx.currentTime + 0.05;
  const frequencies = [220, 329.63, 440, 554.37, 659.25]; // A major 9th chord

  frequencies.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);

    const gainVal = (0.28 / frequencies.length) * volume;
    // Gentle swell
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.35 + idx * 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 2.7);
  });
}

/**
 * Play custom audio URL
 */
function playCustomAudio(url: string, volume: number): Promise<boolean> {
  return new Promise((resolve) => {
    if (!url) {
      resolve(false);
      return;
    }
    const audio = new Audio(url);
    audio.volume = Math.max(0.05, Math.min(1.0, volume));
    audio
      .play()
      .then(() => resolve(true))
      .catch((e) => {
        console.warn('Custom welcome sound playback was blocked or failed:', e);
        resolve(false);
      });
  });
}

/**
 * Test sound on demand (for admin preview / test button)
 */
export async function testWelcomeSound(
  style: WelcomeSoundConfig['style'] = 'zen',
  volume: number = 0.35,
  customUrl?: string
): Promise<boolean> {
  try {
    const clampedVolume = Math.max(0.05, Math.min(1.0, volume || 0.35));

    if (style === 'custom' && customUrl) {
      return await playCustomAudio(customUrl, clampedVolume);
    }

    const ctx = getAudioContext();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    switch (style) {
      case 'marimba':
        synthesizeMarimba(ctx, clampedVolume);
        break;
      case 'modern':
        synthesizeModern(ctx, clampedVolume);
        break;
      case 'ambient':
        synthesizeAmbient(ctx, clampedVolume);
        break;
      case 'zen':
      default:
        synthesizeZenChime(ctx, clampedVolume);
        break;
    }
    return true;
  } catch (err) {
    console.warn('Test welcome sound error:', err);
    return false;
  }
}

/**
 * Play welcome sound according to configuration
 */
export async function playWelcomeSound(config?: WelcomeSoundConfig): Promise<boolean> {
  if (config && config.enabled === false) {
    return false;
  }

  const playMode = config?.playMode || 'once_per_session';
  const SESSION_KEY = 'mg_welcome_sound_played_session';

  if (playMode === 'once_per_session') {
    try {
      const alreadyPlayed = sessionStorage.getItem(SESSION_KEY);
      if (alreadyPlayed === 'true') {
        return false;
      }
    } catch {
      // ignore
    }
  }

  const style = config?.style || 'zen';
  const volume = config?.volume ?? 0.35;
  const customUrl = config?.customAudioUrl;

  const success = await testWelcomeSound(style, volume, customUrl);
  if (success) {
    try {
      sessionStorage.setItem(SESSION_KEY, 'true');
    } catch {
      // ignore
    }
  }
  return success;
}

/**
 * Setup welcome sound with robust browser autoplay fallback
 */
export function initWelcomeSound(config?: WelcomeSoundConfig): () => void {
  if (config && config.enabled === false) {
    return () => {};
  }

  const SESSION_KEY = 'mg_welcome_sound_played_session';
  const playMode = config?.playMode || 'once_per_session';

  if (playMode === 'once_per_session') {
    try {
      if (sessionStorage.getItem(SESSION_KEY) === 'true') {
        return () => {};
      }
    } catch {
      // ignore
    }
  }

  let triggered = false;

  const triggerSound = async () => {
    if (triggered) return;
    triggered = true;
    cleanListeners();
    await playWelcomeSound(config);
  };

  const cleanListeners = () => {
    window.removeEventListener('pointerdown', triggerSound);
    window.removeEventListener('click', triggerSound);
    window.removeEventListener('keydown', triggerSound);
    window.removeEventListener('touchstart', triggerSound);
  };

  // 1. Try immediate playback (works if user has visited or browser allows)
  setTimeout(() => {
    playWelcomeSound(config).then((played) => {
      if (played) {
        triggered = true;
      } else {
        // 2. If autoplay policy suspended AudioContext, listen for first user gesture
        window.addEventListener('pointerdown', triggerSound, { once: true, passive: true });
        window.addEventListener('click', triggerSound, { once: true, passive: true });
        window.addEventListener('keydown', triggerSound, { once: true, passive: true });
        window.addEventListener('touchstart', triggerSound, { once: true, passive: true });
      }
    });
  }, 1200);

  return cleanListeners;
}
