"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useInstallPrompt, useOnlineStatus, useUpdateNotification } from "./pwa-provider";

const COLORS = {
  bg: "#f3f6ff",
  panel: "#ffffff",
  panelBorder: "#d9dff2",
  text: "#1b1450",
  textMuted: "#6b6696",
  accent: "#ff4e77",
  accentGold: "#ffb52b",
  line: "#d9dff2",
  green: "#19b879",
};

export function PWAInstallBanner() {
  const { isInstallable, isInstalled, install } = useInstallPrompt();
  const isOnline = useOnlineStatus();
  const { updateAvailable, update } = useUpdateNotification();
  const [dismissed, setDismissed] = useState(false);
  const [showOfflineBanner, setShowOfflineBanner] = useState(false);

  // Show offline banner when connection is lost
  useEffect(() => {
    if (!isOnline) {
      setShowOfflineBanner(true);
    } else {
      setShowOfflineBanner(false);
    }
  }, [isOnline]);

  // Don't show if dismissed, installed, or offline banner is showing
  if (dismissed || isInstalled || showOfflineBanner) return null;

  // Show install prompt or update notification
  if (!isInstallable && !updateAvailable) return null;

  return (
    <AnimatePresence>
      {isInstallable && (
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -100, opacity: 0 }}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            zIndex: 999,
            background: COLORS.panel,
            borderBottom: `2px solid ${COLORS.accentGold}`,
            boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
          }}
        >
          <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "12px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px", flexWrap: "wrap" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ fontSize: "24px" }}>📱</div>
              <div>
                <div style={{ fontSize: "13px", fontWeight: "bold", color: COLORS.text, textTransform: "uppercase", letterSpacing: "0.5px" }}>
                  INSTALL CYBER ARCADE
                </div>
                <div style={{ fontSize: "11px", color: COLORS.textMuted }}>
                  Add to home screen for offline access & faster loads
                </div>
              </div>
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                onClick={install}
                style={{
                  padding: "10px 20px",
                  background: COLORS.accentGold,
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
                INSTALL
              </button>
              <button
                onClick={() => setDismissed(true)}
                style={{
                  padding: "10px 16px",
                  background: "transparent",
                  border: `1px solid ${COLORS.line}`,
                  borderRadius: "4px",
                  color: COLORS.textMuted,
                  fontSize: "11px",
                  fontWeight: "bold",
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = COLORS.accent;
                  e.currentTarget.style.color = COLORS.accent;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = COLORS.line;
                  e.currentTarget.style.color = COLORS.textMuted;
                }}
              >
                DISMISS
              </button>
            </div>
          </div>
        </motion.div>
      )}
      {updateAvailable && !isInstallable && (
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -100, opacity: 0 }}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            zIndex: 999,
            background: COLORS.panel,
            borderBottom: `2px solid ${COLORS.accent}`,
            boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
          }}
        >
          <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "12px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px", flexWrap: "wrap" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ fontSize: "24px" }}>🔄</div>
              <div>
                <div style={{ fontSize: "13px", fontWeight: "bold", color: COLORS.text, textTransform: "uppercase", letterSpacing: "0.5px" }}>
                  UPDATE AVAILABLE
                </div>
                <div style={{ fontSize: "11px", color: COLORS.textMuted }}>
                  A new version of Cyber Arcade is ready
                </div>
              </div>
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                onClick={update}
                style={{
                  padding: "10px 20px",
                  background: COLORS.accent,
                  border: "none",
                  borderRadius: "4px",
                  color: "#fff3e8",
                  fontSize: "11px",
                  fontWeight: "bold",
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                  cursor: "pointer",
                }}
              >
                RELOAD NOW
              </button>
              <button
                onClick={() => setDismissed(true)}
                style={{
                  padding: "10px 16px",
                  background: "transparent",
                  border: `1px solid ${COLORS.line}`,
                  borderRadius: "4px",
                  color: COLORS.textMuted,
                  fontSize: "11px",
                  fontWeight: "bold",
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = COLORS.accent;
                  e.currentTarget.style.color = COLORS.accent;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = COLORS.line;
                  e.currentTarget.style.color = COLORS.textMuted;
                }}
              >
                LATER
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function OfflineBanner() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <motion.div
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        background: COLORS.accent,
        boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
        padding: "12px 20px",
        textAlign: "center",
      }}
    >
      <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "center", gap: "12px" }}>
        <span style={{ fontSize: "18px" }}>📡</span>
        <span style={{ fontSize: "13px", fontWeight: "bold", color: "#fff3e8", textTransform: "uppercase", letterSpacing: "0.5px" }}>
          OFFLINE MODE
        </span>
        <span style={{ fontSize: "11px", color: "rgba(255,243,232,0.8)" }}>
          Limited functionality available. Reconnecting...
        </span>
      </div>
    </motion.div>
  );
}

export function PWAStatusIndicator() {
  const isOnline = useOnlineStatus();
  const { isInstalled } = useInstallPrompt();

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "4px 12px", background: COLORS.panel, border: `1px solid ${COLORS.panelBorder}`, borderRadius: "4px", fontSize: "11px" }}>
      <div style={{
        width: "8px",
        height: "8px",
        borderRadius: "50%",
        background: isOnline ? COLORS.green : COLORS.accent,
        boxShadow: isOnline ? `0 0 8px ${COLORS.green}` : `0 0 8px ${COLORS.accent}`,
        animation: isOnline ? "pulse 2s infinite" : "none",
      }} />
      <span style={{ color: isOnline ? COLORS.green : COLORS.accent, textTransform: "uppercase", letterSpacing: "0.5px" }}>
        {isOnline ? "ONLINE" : "OFFLINE"}
      </span>
      {isInstalled && (
        <span style={{ color: COLORS.accentGold, textTransform: "uppercase", letterSpacing: "0.5px" }}>
          · INSTALLED
        </span>
      )}
    </div>
  );
}