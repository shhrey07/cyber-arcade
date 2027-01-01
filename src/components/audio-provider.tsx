"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { SoundEngine, getSoundEngine, initSoundEngine, KENNEY_AUDIO_ASSETS, type SoundAsset } from "@/lib/audio";

interface AudioContextValue {
  engine: SoundEngine;
  isInitialized: boolean;
  isMuted: boolean;
  toggleMute: () => void;
  setMasterVolume: (volume: number) => void;
  playSound: (id: string, options?: Parameters<SoundEngine["play"]>[1]) => string | null;
  stopSound: (id: string, fadeOut?: number) => void;
  loadAssets: (assets: SoundAsset[]) => Promise<void>;
}

const AudioContext = createContext<AudioContextValue | null>(null);

export function AudioProvider({
  children,
  autoInit = true,
  preloadAssets = [],
}: {
  children: ReactNode;
  autoInit?: boolean;
  preloadAssets?: SoundAsset[];
}) {
  const [engine] = useState(() => (autoInit ? initSoundEngine() : getSoundEngine()));
  const [isInitialized, setIsInitialized] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    if (autoInit) {
      // Initialize with user interaction
      const handleInteraction = async () => {
        // Resume audio context
        if (engine["audioContext"]?.state === "suspended") {
          await engine.resume();
        }
        if (preloadAssets.length > 0) {
          await engine.loadAssets(preloadAssets);
        }
        // Also load Kenney assets
        await engine.loadAssets(KENNEY_AUDIO_ASSETS);
        setIsInitialized(true);
        document.removeEventListener("click", handleInteraction);
        document.removeEventListener("keydown", handleInteraction);
      };

      document.addEventListener("click", handleInteraction, { once: true });
      document.addEventListener("keydown", handleInteraction, { once: true });

      return () => {
        document.removeEventListener("click", handleInteraction);
        document.removeEventListener("keydown", handleInteraction);
      };
    } else {
      setIsInitialized(true);
    }
  }, [autoInit, preloadAssets, engine]);

  const toggleMute = () => {
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    engine.setMasterVolume(newMuted ? 0 : 0.7);
  };

  const setMasterVolume = (volume: number) => {
    engine.setMasterVolume(volume);
    setIsMuted(volume === 0);
  };

  const playSound = (id: string, options?: Parameters<SoundEngine["play"]>[1]) => {
    if (isMuted) return null;
    return engine.play(id, options);
  };

  const stopSound = (id: string, fadeOut?: number) => {
    engine.stop(id, fadeOut);
  };

  const loadAssets = async (assets: SoundAsset[]) => {
    await engine.loadAssets(assets);
  };

  return (
    <AudioContext.Provider
      value={{
        engine,
        isInitialized,
        isMuted,
        toggleMute,
        setMasterVolume,
        playSound,
        stopSound,
        loadAssets,
      }}
    >
      {children}
    </AudioContext.Provider>
  );
}

export function useAudio() {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error("useAudio must be used within an AudioProvider");
  }
  return context;
}

// Convenience hooks for common sounds
export function useUISounds() {
  const { playSound } = useAudio();
  return {
    click: () => playSound("click", { category: "ui", volume: 0.5 }),
    hover: () => playSound("hover", { category: "ui", volume: 0.3 }),
    success: () => playSound("success", { category: "ui", volume: 0.6 }),
    error: () => playSound("error", { category: "ui", volume: 0.6 }),
    warning: () => playSound("warning", { category: "ui", volume: 0.5 }),
    notification: () => playSound("notification", { category: "ui", volume: 0.5 }),
  };
}

export function useGameSounds() {
  const { playSound, stopSound } = useAudio();
  return {
    trapTrigger: () => playSound("trap-trigger", { category: "effects", volume: 0.8 }),
    trapDodge: () => playSound("trap-dodge", { category: "effects", volume: 0.7 }),
    alarm: () => playSound("alarm", { category: "effects", volume: 0.6, loop: true }),
    stopAlarm: (id: string) => stopSound(id),
    explosion: () => playSound("explosion", { category: "effects", volume: 0.8 }),
    scan: () => playSound("scan", { category: "effects", volume: 0.5 }),
    dataTransfer: () => playSound("data-transfer", { category: "effects", volume: 0.4 }),
    terminalBell: () => playSound("terminal-bell", { category: "ui", volume: 0.4 }),
    levelUp: () => playSound("level-up", { category: "ui", volume: 0.7 }),
    achievement: () => playSound("achievement", { category: "ui", volume: 0.7 }),
    missionStart: () => playSound("mission-start", { category: "music", volume: 0.6 }),
    missionComplete: () => playSound("mission-complete", { category: "music", volume: 0.7 }),
    missionFail: () => playSound("mission-fail", { category: "music", volume: 0.6 }),
    bossEncounter: () => playSound("boss-encounter", { category: "music", volume: 0.5 }),
    typing: () => playSound("typing", { category: "ui", volume: 0.2 }),
  };
}

export function useAmbientSounds() {
  const { playSound, stopSound } = useAudio();
  return {
    startOffice: () => playSound("office-hum", { category: "ambient", loop: true, volume: 0.3 }),
    startServer: () => playSound("server-room", { category: "ambient", loop: true, volume: 0.3 }),
    startCyber: () => playSound("cyber-ambient", { category: "ambient", loop: true, volume: 0.3 }),
    stop: (id: string) => stopSound(id, 2),
  };
}