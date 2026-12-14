import { useCallback, useEffect, useRef, useState } from 'react';

export type SoundEffectType =
  | 'entryCurtain'
  | 'glassClick'
  | 'navSelect'
  | 'scrollMilestone'
  | 'cardHover'
  | 'dialSelect'
  | 'filterSelect'
  | 'panelOpen'
  | 'panelClose'
  | 'addToBag'
  | 'wishlist'
  | 'wishlistSave'
  | 'wishlistRemove'
  | 'quantityStep'
  | 'cartRemove'
  | 'orderSeal'
  | 'spotlightReveal'
  | 'spotlightClose';

export interface PlaySoundOptions {
  step?: number;
  direction?: 'up' | 'down';
  intensity?: number;
}

export type AudioEngineStatus = 'active' | 'awaiting-gesture' | 'muted';

const NOISE_DURATION_SEC = 1.6;

export function useSound(enabled: boolean, volume = 0.72) {
  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const dryBusRef = useRef<GainNode | null>(null);
  const reverbSendRef = useRef<GainNode | null>(null);
  const noiseBufferRef = useRef<AudioBuffer | null>(null);

  const enabledRef = useRef(enabled);
  const volumeRef = useRef(volume);
  const lastThrottleRef = useRef<Record<string, number>>({});

  const [audioUnlocked, setAudioUnlocked] = useState(false);

  useEffect(() => {
    enabledRef.current = enabled;
    if (masterGainRef.current && ctxRef.current) {
      const target = enabled ? Math.max(0, Math.min(1, volumeRef.current)) : 0;
      masterGainRef.current.gain.setTargetAtTime(
        target,
        ctxRef.current.currentTime,
        0.02,
      );
    }
  }, [enabled]);

  useEffect(() => {
    volumeRef.current = Math.max(0, Math.min(1, volume));
    if (masterGainRef.current && ctxRef.current && enabledRef.current) {
      masterGainRef.current.gain.setTargetAtTime(
        volumeRef.current,
        ctxRef.current.currentTime,
        0.02,
      );
    }
  }, [volume]);

  const buildNoiseBuffer = useCallback((ctx: AudioContext): AudioBuffer => {
    const length = Math.floor(ctx.sampleRate * NOISE_DURATION_SEC);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // Warm pink-tinted noise so whooshes & fabric ticks sound organic, never static hiss
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.16;
    }
    return buffer;
  }, []);

  const ensureContext = useCallback(
    (resumeNow = true): AudioContext | null => {
      if (typeof window === 'undefined') return null;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;

      try {
        if (!ctxRef.current || ctxRef.current.state === 'closed') {
          const ctx = new AudioCtx();
          ctxRef.current = ctx;

          // Master chain: dry/wet -> warm low-pass filter -> soft dynamics compressor -> master gain
          const compressor = ctx.createDynamicsCompressor();
          compressor.threshold.setValueAtTime(-16, ctx.currentTime);
          compressor.knee.setValueAtTime(18, ctx.currentTime);
          compressor.ratio.setValueAtTime(3.2, ctx.currentTime);
          compressor.attack.setValueAtTime(0.004, ctx.currentTime);
          compressor.release.setValueAtTime(0.18, ctx.currentTime);

          const warmFilter = ctx.createBiquadFilter();
          warmFilter.type = 'lowpass';
          warmFilter.frequency.setValueAtTime(5200, ctx.currentTime);
          warmFilter.Q.setValueAtTime(0.65, ctx.currentTime);

          const masterGain = ctx.createGain();
          masterGain.gain.setValueAtTime(
            enabledRef.current ? volumeRef.current : 0,
            ctx.currentTime,
          );

          const dryBus = ctx.createGain();
          dryBus.gain.setValueAtTime(1, ctx.currentTime);

          // Subtle algorithmic atelier reverb (dual filtered feedback delay)
          const reverbSend = ctx.createGain();
          reverbSend.gain.setValueAtTime(0.22, ctx.currentTime);

          const delayL = ctx.createDelay(0.5);
          delayL.delayTime.setValueAtTime(0.055, ctx.currentTime);
          const delayR = ctx.createDelay(0.5);
          delayR.delayTime.setValueAtTime(0.089, ctx.currentTime);

          const dampFilter = ctx.createBiquadFilter();
          dampFilter.type = 'lowpass';
          dampFilter.frequency.setValueAtTime(2200, ctx.currentTime);

          const feedbackGain = ctx.createGain();
          feedbackGain.gain.setValueAtTime(0.26, ctx.currentTime);

          reverbSend.connect(delayL);
          delayL.connect(delayR);
          delayR.connect(dampFilter);
          dampFilter.connect(feedbackGain);
          feedbackGain.connect(delayL);

          dryBus.connect(warmFilter);
          dampFilter.connect(warmFilter);
          warmFilter.connect(compressor);
          compressor.connect(masterGain);
          masterGain.connect(ctx.destination);

          masterGainRef.current = masterGain;
          dryBusRef.current = dryBus;
          reverbSendRef.current = reverbSend;
          noiseBufferRef.current = buildNoiseBuffer(ctx);
        }

        const ctx = ctxRef.current;
        if (resumeNow && ctx.state === 'suspended') {
          ctx
            .resume()
            .then(() => {
              if (ctx.state === 'running') setAudioUnlocked(true);
            })
            .catch(() => {});
        } else if (ctx.state === 'running') {
          setAudioUnlocked(true);
        }
        return ctx;
      } catch {
        return null;
      }
    },
    [buildNoiseBuffer],
  );

  // Auto-initialize and resume AudioContext on user's first pointer or keyboard gesture
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const unlock = () => {
      const ctx = ensureContext(true);
      if (ctx && ctx.state === 'running') {
        setAudioUnlocked(true);
      }
    };

    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('touchstart', unlock);
    };
  }, [ensureContext]);

  useEffect(() => {
    return () => {
      if (ctxRef.current && ctxRef.current.state !== 'closed') {
        ctxRef.current.close().catch(() => {});
      }
      ctxRef.current = null;
      masterGainRef.current = null;
      dryBusRef.current = null;
      reverbSendRef.current = null;
      noiseBufferRef.current = null;
    };
  }, []);

  const canPlayNow = (key: string, minGapMs: number): boolean => {
    const nowMs = performance.now();
    const prev = lastThrottleRef.current[key] ?? 0;
    if (nowMs - prev < minGapMs) return false;
    lastThrottleRef.current[key] = nowMs;
    return true;
  };

  const triggerVoice = useCallback(
    (
      ctx: AudioContext,
      {
        freqStart,
        freqEnd,
        duration,
        peakGain,
        type = 'sine',
        delay = 0,
        attack = 0.009,
        filterFreq = 3600,
        wetSend = 0.25,
      }: {
        freqStart: number;
        freqEnd: number;
        duration: number;
        peakGain: number;
        type?: OscillatorType;
        delay?: number;
        attack?: number;
        filterFreq?: number;
        wetSend?: number;
      },
    ) => {
      if (!dryBusRef.current) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(30, freqStart), now);
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(30, freqEnd),
        now + duration,
      );

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(filterFreq, now);
      filter.Q.setValueAtTime(0.8, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(
        Math.max(0.0002, peakGain),
        now + attack,
      );
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(dryBusRef.current);

      if (reverbSendRef.current && wetSend > 0) {
        const send = ctx.createGain();
        send.gain.setValueAtTime(wetSend, now);
        gain.connect(send);
        send.connect(reverbSendRef.current);
      }

      osc.start(now);
      osc.stop(now + duration + 0.03);
    },
    [],
  );

  const triggerFilteredNoise = useCallback(
    (
      ctx: AudioContext,
      {
        freqStart,
        freqMid,
        freqEnd,
        q = 1.6,
        duration,
        peakGain,
        delay = 0,
        attack = 0.015,
        wetSend = 0.22,
      }: {
        freqStart: number;
        freqMid?: number;
        freqEnd: number;
        q?: number;
        duration: number;
        peakGain: number;
        delay?: number;
        attack?: number;
        wetSend?: number;
      },
    ) => {
      if (!dryBusRef.current || !noiseBufferRef.current) return;
      const now = ctx.currentTime + delay;
      const src = ctx.createBufferSource();
      src.buffer = noiseBufferRef.current;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(q, now);
      filter.frequency.setValueAtTime(Math.max(60, freqStart), now);
      if (freqMid) {
        filter.frequency.exponentialRampToValueAtTime(
          Math.max(60, freqMid),
          now + duration * 0.45,
        );
      }
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(60, freqEnd),
        now + duration,
      );

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(
        Math.max(0.0002, peakGain),
        now + attack,
      );
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(dryBusRef.current);

      if (reverbSendRef.current && wetSend > 0) {
        const send = ctx.createGain();
        send.gain.setValueAtTime(wetSend, now);
        gain.connect(send);
        send.connect(reverbSendRef.current);
      }

      src.start(now);
      src.stop(now + duration + 0.03);
    },
    [],
  );

  const play = useCallback(
    (effect: SoundEffectType, options?: PlaySoundOptions): boolean => {
      if (!enabledRef.current) return false;
      const ctx = ensureContext(true);
      if (!ctx || ctx.state === 'suspended') return false;

      const intensity = Math.max(0.4, Math.min(1.2, options?.intensity ?? 1));
      const step = options?.step ?? 0;

      try {
        switch (effect) {
          case 'entryCurtain': {
            if (!canPlayNow('entryCurtain', 500)) return false;
            // Deep warm atmospheric sub-swell + silk curtain air sweep
            triggerVoice(ctx, {
              freqStart: 65.41,
              freqEnd: 98.0,
              duration: 0.72,
              peakGain: 0.09 * intensity,
              type: 'triangle',
              attack: 0.08,
              filterFreq: 420,
              wetSend: 0.45,
            });
            triggerVoice(ctx, {
              freqStart: 196.0,
              freqEnd: 293.66,
              duration: 0.65,
              peakGain: 0.045 * intensity,
              type: 'sine',
              delay: 0.06,
              attack: 0.09,
              filterFreq: 1600,
              wetSend: 0.5,
            });
            triggerFilteredNoise(ctx, {
              freqStart: 280,
              freqMid: 1350,
              freqEnd: 420,
              q: 1.1,
              duration: 0.58,
              peakGain: 0.085 * intensity,
              attack: 0.06,
              wetSend: 0.4,
            });
            return true;
          }

          case 'navSelect': {
            const semitoneShift = Math.pow(2, ((step % 5) - 2) * (0.4 / 12));
            const base = 640 * semitoneShift;
            triggerVoice(ctx, {
              freqStart: base,
              freqEnd: base * 1.14,
              duration: 0.065,
              peakGain: 0.045 * intensity,
              type: 'sine',
              attack: 0.005,
              filterFreq: 2600,
              wetSend: 0.25,
            });
            triggerVoice(ctx, {
              freqStart: base * 0.5,
              freqEnd: base * 0.48,
              duration: 0.045,
              peakGain: 0.025 * intensity,
              type: 'triangle',
              attack: 0.004,
              filterFreq: 950,
              wetSend: 0.12,
            });
            return true;
          }

          case 'scrollMilestone': {
            if (!canPlayNow('scrollMilestone', 850)) return false;
            // Ultra-soft spatial air-whoosh + whisper harmonic
            triggerFilteredNoise(ctx, {
              freqStart: 220,
              freqMid: 680,
              freqEnd: 260,
              q: 1.5,
              duration: 0.26,
              peakGain: 0.032 * intensity,
              attack: 0.045,
              wetSend: 0.35,
            });
            triggerVoice(ctx, {
              freqStart: 196,
              freqEnd: 220,
              duration: 0.22,
              peakGain: 0.016 * intensity,
              type: 'sine',
              attack: 0.05,
              filterFreq: 800,
              wetSend: 0.3,
            });
            return true;
          }

          case 'cardHover': {
            if (!canPlayNow('cardHover', 135)) return false;
            // Whisper-quiet tactile fabric brush & micro ceramic tick
            triggerFilteredNoise(ctx, {
              freqStart: 950,
              freqEnd: 1700,
              q: 2.2,
              duration: 0.032,
              peakGain: 0.026 * intensity,
              attack: 0.004,
              wetSend: 0.08,
            });
            triggerVoice(ctx, {
              freqStart: 1120,
              freqEnd: 780,
              duration: 0.022,
              peakGain: 0.014 * intensity,
              type: 'sine',
              attack: 0.002,
              filterFreq: 2100,
              wetSend: 0.05,
            });
            return true;
          }

          case 'dialSelect':
          case 'filterSelect': {
            // Crisp precision mechanical dial click with ascending micro-pitch steps
            const clampedStep = Math.max(0, Math.min(8, step));
            const pitchRatio = Math.pow(2, (clampedStep * 0.85) / 12);
            const f1 = 540 * pitchRatio;
            triggerVoice(ctx, {
              freqStart: f1,
              freqEnd: f1 * 1.24,
              duration: 0.048,
              peakGain: 0.048 * intensity,
              type: 'triangle',
              attack: 0.003,
              filterFreq: 2400,
              wetSend: 0.16,
            });
            triggerFilteredNoise(ctx, {
              freqStart: 1500 * pitchRatio,
              freqEnd: 900,
              q: 3.4,
              duration: 0.016,
              peakGain: 0.036 * intensity,
              attack: 0.001,
              wetSend: 0.04,
            });
            return true;
          }

          case 'glassClick': {
            triggerVoice(ctx, {
              freqStart: 860,
              freqEnd: 580,
              duration: 0.045,
              peakGain: 0.038 * intensity,
              type: 'sine',
              attack: 0.004,
              filterFreq: 2800,
              wetSend: 0.18,
            });
            return true;
          }

          case 'panelOpen': {
            if (!canPlayNow('panelOpen', 90)) return false;
            triggerFilteredNoise(ctx, {
              freqStart: 380,
              freqEnd: 1200,
              q: 1.4,
              duration: 0.14,
              peakGain: 0.03 * intensity,
              attack: 0.02,
              wetSend: 0.3,
            });
            triggerVoice(ctx, {
              freqStart: 440,
              freqEnd: 587.33,
              duration: 0.14,
              peakGain: 0.042 * intensity,
              type: 'sine',
              attack: 0.01,
              filterFreq: 2600,
              wetSend: 0.32,
            });
            triggerVoice(ctx, {
              freqStart: 659.25,
              freqEnd: 880,
              duration: 0.16,
              peakGain: 0.032 * intensity,
              type: 'sine',
              delay: 0.04,
              attack: 0.012,
              filterFreq: 3200,
              wetSend: 0.36,
            });
            return true;
          }

          case 'panelClose': {
            if (!canPlayNow('panelClose', 90)) return false;
            triggerVoice(ctx, {
              freqStart: 493.88,
              freqEnd: 329.63,
              duration: 0.12,
              peakGain: 0.038 * intensity,
              type: 'sine',
              attack: 0.006,
              filterFreq: 1800,
              wetSend: 0.22,
            });
            return true;
          }

          case 'addToBag': {
            // Rich two-note warm luxury chord + crystal confirmation chime
            triggerVoice(ctx, {
              freqStart: 261.63,
              freqEnd: 261.63,
              duration: 0.24,
              peakGain: 0.048 * intensity,
              type: 'triangle',
              attack: 0.01,
              filterFreq: 1200,
              wetSend: 0.35,
            });
            triggerVoice(ctx, {
              freqStart: 523.25,
              freqEnd: 523.25,
              duration: 0.22,
              peakGain: 0.05 * intensity,
              type: 'sine',
              attack: 0.008,
              filterFreq: 2800,
              wetSend: 0.38,
            });
            triggerVoice(ctx, {
              freqStart: 659.25,
              freqEnd: 783.99,
              duration: 0.28,
              peakGain: 0.052 * intensity,
              type: 'sine',
              delay: 0.055,
              attack: 0.01,
              filterFreq: 3400,
              wetSend: 0.45,
            });
            triggerVoice(ctx, {
              freqStart: 987.77,
              freqEnd: 987.77,
              duration: 0.24,
              peakGain: 0.028 * intensity,
              type: 'sine',
              delay: 0.1,
              attack: 0.012,
              filterFreq: 3800,
              wetSend: 0.5,
            });
            return true;
          }

          case 'wishlist':
          case 'wishlistSave': {
            // Delicate crystalline sparkle ping
            triggerVoice(ctx, {
              freqStart: 880,
              freqEnd: 1318.51,
              duration: 0.15,
              peakGain: 0.042 * intensity,
              type: 'sine',
              attack: 0.006,
              filterFreq: 3800,
              wetSend: 0.42,
            });
            triggerVoice(ctx, {
              freqStart: 1760,
              freqEnd: 1760,
              duration: 0.18,
              peakGain: 0.022 * intensity,
              type: 'sine',
              delay: 0.045,
              attack: 0.008,
              filterFreq: 4200,
              wetSend: 0.48,
            });
            return true;
          }

          case 'wishlistRemove': {
            triggerVoice(ctx, {
              freqStart: 587.33,
              freqEnd: 392.0,
              duration: 0.11,
              peakGain: 0.036 * intensity,
              type: 'sine',
              attack: 0.006,
              filterFreq: 1900,
              wetSend: 0.22,
            });
            return true;
          }

          case 'quantityStep': {
            const up = options?.direction !== 'down';
            triggerVoice(ctx, {
              freqStart: up ? 720 : 540,
              freqEnd: up ? 840 : 450,
              duration: 0.038,
              peakGain: 0.042 * intensity,
              type: 'triangle',
              attack: 0.003,
              filterFreq: 2200,
              wetSend: 0.12,
            });
            return true;
          }

          case 'cartRemove': {
            triggerFilteredNoise(ctx, {
              freqStart: 780,
              freqEnd: 210,
              q: 1.5,
              duration: 0.15,
              peakGain: 0.048 * intensity,
              attack: 0.01,
              wetSend: 0.24,
            });
            triggerVoice(ctx, {
              freqStart: 392,
              freqEnd: 220,
              duration: 0.13,
              peakGain: 0.03 * intensity,
              type: 'sine',
              attack: 0.008,
              filterFreq: 1200,
              wetSend: 0.2,
            });
            return true;
          }

          case 'orderSeal': {
            // Grand warm luxury harmonic chord progression (Cmaj9 -> Gmaj7 shimmer)
            const progression = [
              { freq: 261.63, delay: 0, dur: 0.55, type: 'triangle' as OscillatorType, gain: 0.055 },
              { freq: 392.0, delay: 0.04, dur: 0.5, type: 'sine' as OscillatorType, gain: 0.048 },
              { freq: 493.88, delay: 0.08, dur: 0.52, type: 'sine' as OscillatorType, gain: 0.042 },
              { freq: 587.33, delay: 0.13, dur: 0.56, type: 'sine' as OscillatorType, gain: 0.044 },
              { freq: 783.99, delay: 0.2, dur: 0.62, type: 'sine' as OscillatorType, gain: 0.048 },
              { freq: 987.77, delay: 0.28, dur: 0.68, type: 'sine' as OscillatorType, gain: 0.036 },
            ];
            progression.forEach((n) => {
              triggerVoice(ctx, {
                freqStart: n.freq,
                freqEnd: n.freq * 1.004,
                duration: n.dur,
                peakGain: n.gain * intensity,
                type: n.type,
                delay: n.delay,
                attack: 0.018,
                filterFreq: 3600,
                wetSend: 0.55,
              });
            });
            triggerFilteredNoise(ctx, {
              freqStart: 320,
              freqMid: 1100,
              freqEnd: 460,
              q: 1.2,
              duration: 0.42,
              peakGain: 0.04 * intensity,
              delay: 0.05,
              attack: 0.04,
              wetSend: 0.45,
            });
            return true;
          }

          case 'spotlightReveal': {
            if (!canPlayNow('spotlightReveal', 280)) return false;
            // Step 1 silk-whoosh shutter sweep
            triggerFilteredNoise(ctx, {
              freqStart: 240,
              freqMid: 1450,
              freqEnd: 480,
              q: 1.25,
              duration: 0.46,
              peakGain: 0.068 * intensity,
              attack: 0.045,
              wetSend: 0.38,
            });
            // Warm editorial sub-lift
            triggerVoice(ctx, {
              freqStart: 110,
              freqEnd: 164.81,
              duration: 0.42,
              peakGain: 0.048 * intensity,
              type: 'triangle',
              attack: 0.04,
              filterFreq: 640,
              wetSend: 0.35,
            });
            // Warm frosted-glass reveal chime synced with Step 2/3 spotlight
            triggerVoice(ctx, {
              freqStart: 523.25,
              freqEnd: 659.25,
              duration: 0.34,
              peakGain: 0.042 * intensity,
              type: 'sine',
              delay: 0.22,
              attack: 0.015,
              filterFreq: 3100,
              wetSend: 0.46,
            });
            triggerVoice(ctx, {
              freqStart: 783.99,
              freqEnd: 1046.5,
              duration: 0.36,
              peakGain: 0.032 * intensity,
              type: 'sine',
              delay: 0.36,
              attack: 0.018,
              filterFreq: 3600,
              wetSend: 0.5,
            });
            return true;
          }

          case 'spotlightClose': {
            if (!canPlayNow('spotlightClose', 160)) return false;
            // Soft low glass-fold close tone + gentle air settle
            triggerVoice(ctx, {
              freqStart: 349.23,
              freqEnd: 220.0,
              duration: 0.22,
              peakGain: 0.042 * intensity,
              type: 'sine',
              attack: 0.01,
              filterFreq: 1450,
              wetSend: 0.28,
            });
            triggerFilteredNoise(ctx, {
              freqStart: 620,
              freqEnd: 210,
              q: 1.4,
              duration: 0.2,
              peakGain: 0.028 * intensity,
              attack: 0.015,
              wetSend: 0.22,
            });
            return true;
          }
        }
      } catch {
        // Never allow Web Audio errors to affect UI responsiveness
      }
      return false;
    },
    [ensureContext, triggerFilteredNoise, triggerVoice],
  );

  const status: AudioEngineStatus = !enabled
    ? 'muted'
    : audioUnlocked
      ? 'active'
      : 'awaiting-gesture';

  return {
    play,
    unlockAudio: () => ensureContext(true),
    audioUnlocked,
    status,
  };
}
