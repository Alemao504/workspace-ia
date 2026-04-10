import { useCallback, useEffect, useRef, useState } from "react";

// Ambient lo-fi chord progression: Am - F - C - G
const CHORD_NOTES: number[][] = [
  [220.0, 261.63, 329.63], // Am: A3, C4, E4
  [174.61, 220.0, 261.63], // F: F3, A3, C4
  [261.63, 329.63, 392.0], // C: C4, E4, G4
  [196.0, 246.94, 293.66], // G: G3, B3, D4
];

const CHORD_DURATION = 4; // seconds per chord
const FADE_DURATION = 1.5; // seconds for fade in/out

export interface AmbientMusicState {
  isPlaying: boolean;
  volume: number;
  toggle: () => void;
  setVolume: (v: number) => void;
}

export function useAmbientMusic(): AmbientMusicState {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolumeState] = useState(0.35);

  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const oscRefs = useRef<OscillatorNode[]>([]);
  const gainRefs = useRef<GainNode[]>([]);
  const chordTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const chordIdxRef = useRef(0);
  const isPlayingRef = useRef(false);
  const volumeRef = useRef(volume);

  useEffect(() => {
    volumeRef.current = volume;
    if (masterGainRef.current && isPlayingRef.current) {
      masterGainRef.current.gain.setTargetAtTime(
        volume,
        masterGainRef.current.context.currentTime,
        0.1,
      );
    }
  }, [volume]);

  const getCtx = useCallback(() => {
    if (!ctxRef.current || ctxRef.current.state === "closed") {
      ctxRef.current = new AudioContext();
    }
    if (ctxRef.current.state === "suspended") {
      ctxRef.current.resume();
    }
    return ctxRef.current;
  }, []);

  const stopAllOscillators = useCallback(() => {
    for (const osc of oscRefs.current) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {}
    }
    for (const g of gainRefs.current) {
      try {
        g.disconnect();
      } catch {}
    }
    oscRefs.current = [];
    gainRefs.current = [];
  }, []);

  const playChord = useCallback(
    (ctx: AudioContext, masterGain: GainNode, notes: number[]) => {
      stopAllOscillators();
      const now = ctx.currentTime;

      for (const freq of notes) {
        // Main tone
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.setTargetAtTime(freq * 1.002, now + 0.5, 2);
        oscGain.gain.setValueAtTime(0, now);
        oscGain.gain.linearRampToValueAtTime(0.28, now + 0.6);
        oscGain.gain.setTargetAtTime(0.22, now + 1.5, 1.5);
        osc.connect(oscGain);
        oscGain.connect(masterGain);
        osc.start(now);
        oscRefs.current.push(osc);
        gainRefs.current.push(oscGain);

        // Detuned layer for richness
        const osc2 = ctx.createOscillator();
        const osc2Gain = ctx.createGain();
        osc2.type = "sine";
        osc2.frequency.setValueAtTime(freq * 0.998, now);
        osc2Gain.gain.setValueAtTime(0, now);
        osc2Gain.gain.linearRampToValueAtTime(0.12, now + 0.8);
        osc2Gain.gain.setTargetAtTime(0.08, now + 1.5, 1.5);
        osc2.connect(osc2Gain);
        osc2Gain.connect(masterGain);
        osc2.start(now);
        oscRefs.current.push(osc2);
        gainRefs.current.push(osc2Gain);

        // Sub-octave for depth
        const osc3 = ctx.createOscillator();
        const osc3Gain = ctx.createGain();
        osc3.type = "sine";
        osc3.frequency.setValueAtTime(freq / 2, now);
        osc3Gain.gain.setValueAtTime(0, now);
        osc3Gain.gain.linearRampToValueAtTime(0.08, now + 1.0);
        osc3Gain.gain.setTargetAtTime(0.06, now + 2, 1.5);
        osc3.connect(osc3Gain);
        osc3Gain.connect(masterGain);
        osc3.start(now);
        oscRefs.current.push(osc3);
        gainRefs.current.push(osc3Gain);
      }
    },
    [stopAllOscillators],
  );

  const scheduleNextChord = useCallback(
    (ctx: AudioContext, masterGain: GainNode) => {
      if (!isPlayingRef.current) return;
      chordIdxRef.current = (chordIdxRef.current + 1) % CHORD_NOTES.length;
      const notes = CHORD_NOTES[chordIdxRef.current];
      playChord(ctx, masterGain, notes);
      chordTimerRef.current = setTimeout(
        () => scheduleNextChord(ctx, masterGain),
        CHORD_DURATION * 1000,
      );
    },
    [playChord],
  );

  const startMusic = useCallback(() => {
    try {
      const ctx = getCtx();
      const masterGain = ctx.createGain();
      masterGainRef.current = masterGain;

      // Low-pass filter for warmth
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1400, ctx.currentTime);
      filter.Q.setValueAtTime(0.6, ctx.currentTime);

      masterGain.connect(filter);
      filter.connect(ctx.destination);

      // Fade in
      masterGain.gain.setValueAtTime(0, ctx.currentTime);
      masterGain.gain.linearRampToValueAtTime(
        volumeRef.current,
        ctx.currentTime + FADE_DURATION,
      );

      isPlayingRef.current = true;
      chordIdxRef.current = 0;
      playChord(ctx, masterGain, CHORD_NOTES[0]);

      chordTimerRef.current = setTimeout(
        () => scheduleNextChord(ctx, masterGain),
        CHORD_DURATION * 1000,
      );
    } catch {
      // AudioContext not available
    }
  }, [getCtx, playChord, scheduleNextChord]);

  const stopMusic = useCallback(() => {
    isPlayingRef.current = false;
    if (chordTimerRef.current) clearTimeout(chordTimerRef.current);

    const ctx = ctxRef.current;
    const masterGain = masterGainRef.current;
    if (ctx && masterGain) {
      masterGain.gain.setTargetAtTime(0, ctx.currentTime, FADE_DURATION / 3);
      setTimeout(() => stopAllOscillators(), FADE_DURATION * 1000 + 200);
    } else {
      stopAllOscillators();
    }
  }, [stopAllOscillators]);

  const toggle = useCallback(() => {
    if (isPlayingRef.current) {
      stopMusic();
      setIsPlaying(false);
    } else {
      startMusic();
      setIsPlaying(true);
    }
  }, [startMusic, stopMusic]);

  const setVolume = useCallback((v: number) => {
    setVolumeState(v);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isPlayingRef.current = false;
      if (chordTimerRef.current) clearTimeout(chordTimerRef.current);
      stopAllOscillators();
      if (ctxRef.current) {
        try {
          ctxRef.current.close();
        } catch {}
      }
    };
  }, [stopAllOscillators]);

  return { isPlaying, volume, toggle, setVolume };
}
