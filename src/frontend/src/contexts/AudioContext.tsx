import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useAmbientMusic } from "../hooks/useAmbientMusic";
import { useNinaSounds } from "../hooks/useNinaSounds";

interface AudioSettings {
  musicEnabled: boolean;
  soundsEnabled: boolean;
  notificationsEnabled: boolean;
  musicVolume: number;
  soundsVolume: number;
}

type SoundType = "notification" | "success" | "error" | "surprise" | "click";

interface AudioContextValue {
  settings: AudioSettings;
  updateSettings: (partial: Partial<AudioSettings>) => void;
  isPlaying: boolean;
  toggleMusic: () => void;
  setMusicVolume: (v: number) => void;
  playSound: (type: SoundType) => void;
}

const defaultSettings: AudioSettings = {
  musicEnabled: false,
  soundsEnabled: true,
  notificationsEnabled: true,
  musicVolume: 0.35,
  soundsVolume: 0.6,
};

const AudioCtx = createContext<AudioContextValue | null>(null);

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AudioSettings>(() => {
    try {
      const saved = localStorage.getItem("nina_audio_settings");
      if (saved) return { ...defaultSettings, ...JSON.parse(saved) };
    } catch {}
    return defaultSettings;
  });

  const music = useAmbientMusic();
  const sounds = useNinaSounds(settings.soundsEnabled, settings.soundsVolume);

  // Keep music volume in sync
  useEffect(() => {
    music.setVolume(settings.musicVolume);
  }, [settings.musicVolume, music.setVolume]);

  // Persist settings
  useEffect(() => {
    localStorage.setItem("nina_audio_settings", JSON.stringify(settings));
  }, [settings]);

  const updateSettings = useCallback(
    (partial: Partial<AudioSettings>) => {
      setSettings((prev) => {
        const next = { ...prev, ...partial };
        // If music was playing and user disabled music, stop it
        if (prev.musicEnabled && !next.musicEnabled && music.isPlaying) {
          music.toggle();
        }
        return next;
      });
    },
    [music],
  );

  return (
    <AudioCtx.Provider
      value={{
        settings,
        updateSettings,
        isPlaying: music.isPlaying,
        toggleMusic: music.toggle,
        setMusicVolume: music.setVolume,
        playSound: sounds.playSound,
      }}
    >
      {children}
    </AudioCtx.Provider>
  );
}

export function useAudio() {
  const ctx = useContext(AudioCtx);
  if (!ctx) throw new Error("useAudio must be used within AudioProvider");
  return ctx;
}
