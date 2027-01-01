"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useAudio } from "./audio-provider";

const COLORS = {
  bg: "#0b1215",
  panel: "#14242a",
  panelBorder: "#2d4147",
  text: "#e8e4d8",
  textMuted: "#7a8c8f",
  accent: "#c94d38",
  accentGold: "#d4a843",
  line: "#2d4147",
  green: "#2d8a3e",
};

interface VolumeSliderProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  icon?: string;
}

function VolumeSlider({ label, value, onChange, icon }: VolumeSliderProps) {
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = parseFloat(e.target.value);
    setLocalValue(newValue);
    onChange(newValue);
  };

  return (
    <div style={{ marginBottom: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          {icon && <span style={{ fontSize: "16px" }}>{icon}</span>}
          <span style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "1px", color: COLORS.text }}>
            {label}
          </span>
        </div>
        <span style={{ fontSize: "12px", fontWeight: "bold", color: COLORS.accentGold }}>
          {Math.round(localValue * 100)}%
        </span>
      </div>
      <input
        type="range"
        min="0"
        max="1"
        step="0.05"
        value={localValue}
        onChange={handleChange}
        style={{
          width: "100%",
          height: "6px",
          appearance: "none",
          background: COLORS.line,
          borderRadius: "3px",
          outline: "none",
          cursor: "pointer",
        }}
      />
    </div>
  );
}

export default function SoundSettings({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { engine, isMuted, toggleMute } = useAudio();
  const [volumes, setVolumes] = useState({
    master: 0.7,
    ui: 0.8,
    ambient: 0.4,
    effects: 0.7,
    music: 0.5,
    voice: 0.9,
  });

  useEffect(() => {
    if (engine) {
      const config = engine.getConfig();
      setVolumes({
        master: config.masterVolume,
        ui: config.categoryVolumes.ui,
        ambient: config.categoryVolumes.ambient,
        effects: config.categoryVolumes.effects,
        music: config.categoryVolumes.music,
        voice: config.categoryVolumes.voice,
      });
    }
  }, [engine]);

  const handleVolumeChange = (category: keyof typeof volumes, value: number) => {
    const newVolumes = { ...volumes, [category]: value };
    setVolumes(newVolumes);

    if (engine) {
      if (category === "master") {
        engine.setMasterVolume(value);
      } else {
        engine.setCategoryVolume(category as "ui" | "ambient" | "effects" | "music" | "voice", value);
      }
    }
  };

  const testSound = (soundId: string, category: keyof typeof volumes) => {
    if (category === "master") return;
    engine.play(soundId, { category: category as "ui" | "ambient" | "effects" | "music" | "voice", volume: volumes[category] });
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      style={{
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        zIndex: 1000,
        width: "90%",
        maxWidth: "500px",
        background: COLORS.panel,
        border: `2px solid ${COLORS.panelBorder}`,
        borderRadius: "8px",
        padding: "24px",
        boxShadow: "0 20px 40px rgba(0,0,0,0.5)",
      }}
    >
      {/* Overlay */}
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "rgba(0,0,0,0.7)",
          zIndex: -1,
        }}
      />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <h2 style={{ fontFamily: "'Arial Narrow', sans-serif", fontSize: "24px", fontWeight: "bold", color: COLORS.text }}>
          AUDIO SETTINGS
        </h2>
        <button
          onClick={onClose}
          style={{
            background: "none",
            border: "none",
            color: COLORS.textMuted,
            fontSize: "24px",
            cursor: "pointer",
            lineHeight: 1,
            padding: "4px",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = COLORS.accent)}
          onMouseLeave={(e) => (e.currentTarget.style.color = COLORS.textMuted)}
        >
          ✕
        </button>
      </div>

      {/* Master Mute Toggle */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px", background: COLORS.bg, borderRadius: "4px", marginBottom: "24px", border: `1px solid ${COLORS.line}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span style={{ fontSize: "24px" }}>{isMuted ? "🔇" : "🔊"}</span>
          <div>
            <div style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "1px", color: COLORS.textMuted }}>
              MASTER AUDIO
            </div>
            <div style={{ fontSize: "16px", fontWeight: "bold", color: COLORS.text }}>
              {isMuted ? "MUTED" : "ENABLED"}
            </div>
          </div>
        </div>
        <button
          onClick={toggleMute}
          style={{
            padding: "10px 20px",
            background: isMuted ? COLORS.accent : COLORS.accentGold,
            border: "none",
            borderRadius: "4px",
            color: COLORS.bg,
            fontSize: "11px",
            fontWeight: "bold",
            textTransform: "uppercase",
            letterSpacing: "1px",
            cursor: "pointer",
          }}
        >
          {isMuted ? "UNMUTE" : "MUTE"}
        </button>
      </div>

      {/* Volume Sliders */}
      <div style={{ marginBottom: "24px" }}>
        <div style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "1px", color: COLORS.textMuted, marginBottom: "16px" }}>
          VOLUME LEVELS
        </div>

        <VolumeSlider
          label="Master"
          icon="🔊"
          value={volumes.master}
          onChange={(v) => handleVolumeChange("master", v)}
        />

        <VolumeSlider
          label="UI Sounds"
          icon="🖱️"
          value={volumes.ui}
          onChange={(v) => handleVolumeChange("ui", v)}
        />

        <VolumeSlider
          label="Ambient"
          icon="🌫️"
          value={volumes.ambient}
          onChange={(v) => handleVolumeChange("ambient", v)}
        />

        <VolumeSlider
          label="Effects"
          icon="💥"
          value={volumes.effects}
          onChange={(v) => handleVolumeChange("effects", v)}
        />

        <VolumeSlider
          label="Music"
          icon="🎵"
          value={volumes.music}
          onChange={(v) => handleVolumeChange("music", v)}
        />

        <VolumeSlider
          label="Voice"
          icon="🎙️"
          value={volumes.voice}
          onChange={(v) => handleVolumeChange("voice", v)}
        />
      </div>

      {/* Test Sounds */}
      <div style={{ marginBottom: "24px" }}>
        <div style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "1px", color: COLORS.textMuted, marginBottom: "16px" }}>
          TEST SOUNDS
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "8px" }}>
          <button
            onClick={() => testSound("click", "ui")}
            style={testButtonStyle}
          >
            UI Click
          </button>
          <button
            onClick={() => testSound("success", "ui")}
            style={testButtonStyle}
          >
            Success
          </button>
          <button
            onClick={() => testSound("error", "ui")}
            style={testButtonStyle}
          >
            Error
          </button>
          <button
            onClick={() => testSound("trap-trigger", "effects")}
            style={testButtonStyle}
          >
            Trap Trigger
          </button>
          <button
            onClick={() => testSound("trap-dodge", "effects")}
            style={testButtonStyle}
          >
            Trap Dodge
          </button>
          <button
            onClick={() => testSound("level-up", "ui")}
            style={testButtonStyle}
          >
            Level Up
          </button>
          <button
            onClick={() => testSound("mission-complete", "music")}
            style={testButtonStyle}
          >
            Mission Complete
          </button>
          <button
            onClick={() => testSound("cyber-ambient", "ambient")}
            style={testButtonStyle}
          >
            Ambient
          </button>
        </div>
      </div>

      {/* Audio Stats */}
      <div style={{ padding: "16px", background: COLORS.bg, borderRadius: "4px", border: `1px solid ${COLORS.line}` }}>
        <div style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "1px", color: COLORS.textMuted, marginBottom: "12px" }}>
          ENGINE STATUS
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px", fontSize: "12px" }}>
          <div>
            <div style={{ color: COLORS.textMuted }}>Playing Sounds</div>
            <div style={{ fontSize: "18px", fontWeight: "bold", color: COLORS.accentGold }}>{engine.getPlayingCount()}</div>
          </div>
          <div>
            <div style={{ color: COLORS.textMuted }}>Max Concurrent</div>
            <div style={{ fontSize: "18px", fontWeight: "bold", color: COLORS.accentGold }}>{engine.getConfig().maxConcurrentSounds}</div>
          </div>
          <div>
            <div style={{ color: COLORS.textMuted }}>Spatial Audio</div>
            <div style={{ fontSize: "18px", fontWeight: "bold", color: COLORS.accentGold }}>
              {engine.getConfig().enableSpatialAudio ? "ON" : "OFF"}
            </div>
          </div>
        </div>
      </div>

      {/* Close Button */}
      <button
        onClick={onClose}
        style={{
          width: "100%",
          padding: "12px",
          marginTop: "16px",
          background: "transparent",
          border: `1px solid ${COLORS.line}`,
          borderRadius: "4px",
          color: COLORS.text,
          fontSize: "12px",
          fontWeight: "bold",
          textTransform: "uppercase",
          letterSpacing: "1px",
          cursor: "pointer",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = COLORS.accentGold;
          e.currentTarget.style.color = COLORS.accentGold;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = COLORS.line;
          e.currentTarget.style.color = COLORS.text;
        }}
      >
        DONE
      </button>
    </motion.div>
  );
}

const testButtonStyle: React.CSSProperties = {
  padding: "10px 12px",
  background: COLORS.bg,
  border: `1px solid ${COLORS.line}`,
  borderRadius: "4px",
  color: COLORS.text,
  fontSize: "11px",
  fontWeight: "bold",
  textTransform: "uppercase",
  letterSpacing: "0.5px",
  cursor: "pointer",
  transition: "all 0.2s",
};