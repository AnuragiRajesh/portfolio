import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

type SoundKind = 'tick' | 'open' | 'success';

interface SoundContextValue {
  enabled: boolean;
  toggle: () => void;
  setEnabled: (value: boolean) => void;
  play: (kind?: SoundKind) => void;
}

const SoundContext = createContext<SoundContextValue | null>(null);
const STORAGE_KEY = 'ra-os-sound';

const TONES: Record<SoundKind, { freq: number; to: number; duration: number; gain: number }> = {
  tick: { freq: 620, to: 700, duration: 0.045, gain: 0.022 },
  open: { freq: 420, to: 640, duration: 0.09, gain: 0.026 },
  success: { freq: 560, to: 900, duration: 0.16, gain: 0.028 },
};

export function SoundProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabledState] = useState(false);
  const audioRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    try {
      setEnabledState(window.localStorage.getItem(STORAGE_KEY) === 'on');
    } catch {
      // Storage can be blocked. Sound stays off.
    }
  }, []);

  const setEnabled = useCallback((value: boolean) => {
    setEnabledState(value);
    try {
      window.localStorage.setItem(STORAGE_KEY, value ? 'on' : 'off');
    } catch {
      // Ignore storage errors.
    }
  }, []);

  const toggle = useCallback(() => {
    setEnabledState((current) => {
      const next = !current;
      try {
        window.localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off');
      } catch {
        // Ignore storage errors.
      }
      return next;
    });
  }, []);

  const play = useCallback(
    (kind: SoundKind = 'tick') => {
      if (!enabled) return;
      try {
        const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctor) return;
        audioRef.current ??= new Ctor();
        const ctx = audioRef.current;
        if (ctx.state === 'suspended') void ctx.resume();
        const { freq, to, duration, gain } = TONES[kind];
        const osc = ctx.createOscillator();
        const amp = ctx.createGain();
        const now = ctx.currentTime;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(to, now + duration);
        amp.gain.setValueAtTime(0.0001, now);
        amp.gain.exponentialRampToValueAtTime(gain, now + 0.012);
        amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(amp);
        amp.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch {
        // Sound is a progressive enhancement.
      }
    },
    [enabled],
  );

  useEffect(() => {
    return () => {
      if (audioRef.current) void audioRef.current.close();
    };
  }, []);

  const value = useMemo(
    () => ({ enabled, toggle, setEnabled, play }),
    [enabled, toggle, setEnabled, play],
  );

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export function useSound(): SoundContextValue {
  const ctx = useContext(SoundContext);
  if (!ctx) throw new Error('useSound must be used inside SoundProvider');
  return ctx;
}
