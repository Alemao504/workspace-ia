import { useCallback, useRef } from "react";

type SoundType = "notification" | "success" | "error" | "surprise" | "click";

export interface NinaSoundsState {
  playSound: (type: SoundType) => void;
}

export function useNinaSounds(
  enabled: boolean,
  volume: number,
): NinaSoundsState {
  const ctxRef = useRef<AudioContext | null>(null);
  const volumeRef = useRef(volume);
  volumeRef.current = volume;

  const getCtx = useCallback(() => {
    if (!ctxRef.current || ctxRef.current.state === "closed") {
      ctxRef.current = new AudioContext();
    }
    if (ctxRef.current.state === "suspended") {
      ctxRef.current.resume();
    }
    return ctxRef.current;
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: volume read via ref, enabled captured directly
  const playSound = useCallback(
    (type: SoundType) => {
      if (!enabled) return;
      try {
        const ctx = getCtx();
        const now = ctx.currentTime;
        const vol = volumeRef.current;

        if (type === "notification") {
          // Ding: two-tone sine
          [880, 1100].forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(freq, now + i * 0.12);
            g.gain.setValueAtTime(0, now + i * 0.12);
            g.gain.linearRampToValueAtTime(0.4 * vol, now + i * 0.12 + 0.02);
            g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.35);
            osc.connect(g);
            g.connect(ctx.destination);
            osc.start(now + i * 0.12);
            osc.stop(now + i * 0.12 + 0.36);
          });
        } else if (type === "success") {
          // Happy melody: C5-E5-G5
          [523, 659, 784].forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = "triangle";
            osc.frequency.setValueAtTime(freq, now + i * 0.14);
            g.gain.setValueAtTime(0, now + i * 0.14);
            g.gain.linearRampToValueAtTime(0.35 * vol, now + i * 0.14 + 0.02);
            g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.4);
            osc.connect(g);
            g.connect(ctx.destination);
            osc.start(now + i * 0.14);
            osc.stop(now + i * 0.14 + 0.41);
          });
        } else if (type === "error") {
          // Low descending sawtooth
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(220, now);
          osc.frequency.linearRampToValueAtTime(110, now + 0.4);
          g.gain.setValueAtTime(0.3 * vol, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.51);
        } else if (type === "surprise") {
          // Sweep pop
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(300, now);
          osc.frequency.exponentialRampToValueAtTime(900, now + 0.15);
          osc.frequency.exponentialRampToValueAtTime(600, now + 0.3);
          g.gain.setValueAtTime(0.4 * vol, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.36);
        } else if (type === "click") {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(1200, now);
          g.gain.setValueAtTime(0.2 * vol, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.09);
        }
      } catch {
        // AudioContext blocked or unavailable
      }
    },
    [enabled, getCtx],
  );

  return { playSound };
}
