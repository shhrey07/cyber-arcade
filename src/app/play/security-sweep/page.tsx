"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";

interface Issue {
  id: string;
  room: string;
  type: "door" | "computer" | "document" | "device" | "window";
  description: string;
  x: number;
  y: number;
  fixed: boolean;
  points: number;
}

const ROOMS = [
  { id: 1, name: "Lobby", color: "#60A5FA" },
  { id: 2, name: "Engineering", color: "#A78BFA" },
  { id: 3, name: "Finance", color: "#F59E0B" },
  { id: 4, name: "Executive", color: "#EC4899" },
  { id: 5, name: "Data Center", color: "#10B981" }
];

const INITIAL_ISSUES: Issue[] = [
  // Lobby
  { id: "L1", room: "Lobby", type: "door", description: "Main entrance unlocked", x: 15, y: 80, fixed: false, points: 20 },
  { id: "L2", room: "Lobby", type: "computer", description: "Reception PC logged in", x: 45, y: 50, fixed: false, points: 25 },
  { id: "L3", room: "Lobby", type: "document", description: "Visitor log on counter", x: 75, y: 60, fixed: false, points: 15 },
  
  // Engineering
  { id: "E1", room: "Engineering", type: "device", description: "Laptop left charging", x: 25, y: 40, fixed: false, points: 30 },
  { id: "E2", room: "Engineering", type: "computer", description: "Workstation unlocked", x: 55, y: 70, fixed: false, points: 25 },
  { id: "E3", room: "Engineering", type: "window", description: "Window open", x: 85, y: 30, fixed: false, points: 20 },
  { id: "E4", room: "Engineering", type: "document", description: "Code in trash", x: 20, y: 75, fixed: false, points: 35 },
  
  // Finance  
  { id: "F1", room: "Finance", type: "computer", description: "Banking portal open", x: 40, y: 55, fixed: false, points: 40 },
  { id: "F2", room: "Finance", type: "document", description: "Payroll on printer", x: 70, y: 45, fixed: false, points: 35 },
  { id: "F3", room: "Finance", type: "door", description: "Server room ajar", x: 15, y: 25, fixed: false, points: 30 },
  
  // Executive
  { id: "EX1", room: "Executive", type: "document", description: "Merger docs on desk", x: 50, y: 50, fixed: false, points: 50 },
  { id: "EX2", room: "Executive", type: "computer", description: "Email client logged in", x: 30, y: 70, fixed: false, points: 30 },
  { id: "EX3", room: "Executive", type: "device", description: "Tablet unlocked", x: 75, y: 35, fixed: false, points: 35 },
  
  // Data Center
  { id: "DC1", room: "Data Center", type: "door", description: "Server room unlocked", x: 20, y: 50, fixed: false, points: 50 },
  { id: "DC2", room: "Data Center", type: "computer", description: "Admin console active", x: 50, y: 60, fixed: false, points: 60 },
  { id: "DC3", room: "Data Center", type: "window", description: "Vent cover missing", x: 80, y: 25, fixed: false, points: 25 },
  { id: "DC4", room: "Data Center", type: "document", description: "Backup tapes unsecured", x: 35, y: 80, fixed: false, points: 40 }
];

const ICONS = {
  door: "🚪",
  computer: "💻",
  document: "📄",
  device: "📱",
  window: "🪟"
};

export default function SecuritySweepGame() {
  const router = useRouter();
  const [gameState, setGameState] = useState<"intro" | "playing" | "complete">("intro");
  const [currentRoom, setCurrentRoom] = useState(0);
  const [issues, setIssues] = useState<Issue[]>(INITIAL_ISSUES);
  const [score, setScore] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [streak, setStreak] = useState(0);
  const [showTooltip, setShowTooltip] = useState<string | null>(null);

  // Timer
  useEffect(() => {
    if (gameState !== "playing") return;
    const timer = setInterval(() => setTimeElapsed(t => t + 1), 1000);
    return () => clearInterval(timer);
  }, [gameState]);

  const roomIssues = issues.filter(i => i.room === ROOMS[currentRoom].name);
  const totalFixed = issues.filter(i => i.fixed).length;
  const totalIssues = issues.length;

  const handleFix = (issueId: string) => {
    setIssues(prev => prev.map(i => 
      i.id === issueId ? { ...i, fixed: true } : i
    ));
    
    const issue = issues.find(i => i.id === issueId)!;
    const multiplier = Math.floor(streak / 3) * 0.5 + 1;
    setScore(s => s + Math.round(issue.points * multiplier));
    setStreak(s => s + 1);

    // Check completion
    if (issues.filter(i => !i.fixed).length === 1) {
      setTimeout(() => setGameState("complete"), 800);
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  if (gameState === "intro") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl w-full bg-white rounded-3xl p-8 shadow-2xl border-2 border-blue-200"
        >
          <div className="text-center mb-8">
            <div className="text-8xl mb-4">🏢</div>
            <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-600 mb-3">
              Security Sweep
            </h1>
            <p className="text-xl text-gray-600">Everyone's gone home. Lock it down.</p>
          </div>

          <div className="space-y-4 mb-8">
            <div className="flex gap-4 p-4 bg-blue-50 rounded-2xl">
              <span className="text-4xl">🎯</span>
              <div>
                <h3 className="font-black text-gray-800 mb-1">Your Mission</h3>
                <p className="text-gray-600 text-sm">Sweep all 5 floors. Find and fix every security issue.</p>
              </div>
            </div>

            <div className="flex gap-4 p-4 bg-cyan-50 rounded-2xl">
              <span className="text-4xl">🔍</span>
              <div>
                <h3 className="font-black text-gray-800 mb-1">What to Look For</h3>
                <p className="text-gray-600 text-sm">Unlocked doors • Logged-in computers • Sensitive documents • Unsecured devices</p>
              </div>
            </div>

            <div className="flex gap-4 p-4 bg-purple-50 rounded-2xl">
              <span className="text-4xl">⚡</span>
              <div>
                <h3 className="font-black text-gray-800 mb-1">Build Streaks</h3>
                <p className="text-gray-600 text-sm">Fix issues fast to build combos. Every 3 fixes = score multiplier!</p>
              </div>
            </div>
          </div>

          <button
            onClick={() => setGameState("playing")}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-black text-xl shadow-xl hover:shadow-2xl transition transform hover:scale-105"
          >
            Start Patrol 🚀
          </button>
        </motion.div>
      </div>
    );
  }

  if (gameState === "complete") {
    const maxScore = INITIAL_ISSUES.reduce((sum, i) => sum + i.points, 0);
    const perfect = score >= maxScore;

    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl w-full bg-white rounded-3xl p-8 shadow-2xl border-2 border-green-200"
        >
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring" }}
              className="text-8xl mb-4"
            >
              {perfect ? "🏆" : "✅"}
            </motion.div>
            <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-600 mb-3">
              {perfect ? "Perfect Sweep!" : "Building Secured!"}
            </h1>
            <p className="text-xl text-gray-600">{perfect ? "Flawless patrol!" : "All issues fixed."}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-gradient-to-br from-amber-100 to-orange-100 rounded-2xl p-6 text-center border-2 border-amber-200">
              <div className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-orange-600 mb-1">
                {score}
              </div>
              <div className="text-sm font-bold text-gray-600">FINAL SCORE</div>
            </div>
            <div className="bg-gradient-to-br from-purple-100 to-pink-100 rounded-2xl p-6 text-center border-2 border-purple-200">
              <div className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 mb-1">
                {formatTime(timeElapsed)}
              </div>
              <div className="text-sm font-bold text-gray-600">TIME</div>
            </div>
          </div>

          <div className="space-y-3 mb-8">
            {ROOMS.map((room) => {
              const roomFixed = issues.filter(i => i.room === room.name && i.fixed).length;
              const roomTotal = issues.filter(i => i.room === room.name).length;
              return (
                <div key={room.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                  <span className="font-bold text-gray-800">{room.name}</span>
                  <span className="font-bold text-green-600">{roomFixed}/{roomTotal} ✓</span>
                </div>
              );
            })}
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => router.push("/")}
              className="flex-1 py-3 rounded-xl bg-gray-200 hover:bg-gray-300 font-bold transition"
            >
              ← Home
            </button>
            <button
              onClick={() => window.location.reload()}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold hover:shadow-xl transition"
            >
              Play Again
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-4">
      {/* HUD */}
      <div className="max-w-6xl mx-auto mb-4">
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div>
                <div className="text-xs text-white/60 font-bold mb-1">SCORE</div>
                <div className="text-3xl font-black text-amber-400">{score}</div>
              </div>
              <div className="h-12 w-px bg-white/20"></div>
              <div>
                <div className="text-xs text-white/60 font-bold mb-1">TIME</div>
                <div className="text-2xl font-black text-white">{formatTime(timeElapsed)}</div>
              </div>
              <div className="h-12 w-px bg-white/20"></div>
              <div>
                <div className="text-xs text-white/60 font-bold mb-1">COMBO</div>
                <div className="text-2xl font-black text-purple-400">x{(Math.floor(streak / 3) * 0.5 + 1).toFixed(1)}</div>
              </div>
            </div>

            <div className="text-right">
              <div className="text-xs text-white/60 font-bold mb-1">PROGRESS</div>
              <div className="text-2xl font-black text-white">{totalFixed}/{totalIssues}</div>
            </div>
          </div>

          {/* Room Tabs */}
          <div className="flex gap-2 mt-4">
            {ROOMS.map((room, idx) => {
              const roomCompleted = issues.filter(i => i.room === room.name).every(i => i.fixed);
              return (
                <button
                  key={room.id}
                  onClick={() => setCurrentRoom(idx)}
                  className={`flex-1 py-2 px-3 rounded-xl font-bold text-sm transition ${
                    currentRoom === idx
                      ? 'bg-white text-gray-900'
                      : roomCompleted
                      ? 'bg-green-500/20 text-green-300'
                      : 'bg-white/10 text-white/60 hover:bg-white/20'
                  }`}
                >
                  {roomCompleted && '✓ '}{room.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Room View */}
      <div className="max-w-6xl mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentRoom}
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            className="bg-white/10 backdrop-blur-xl rounded-2xl p-8 border border-white/20"
          >
            <h2 className="text-4xl font-black text-white mb-6">{ROOMS[currentRoom].name}</h2>

            {/* Isometric Room View */}
            <div 
              className="relative w-full h-96 rounded-xl mb-6 overflow-hidden"
              style={{ 
                background: `linear-gradient(135deg, ${ROOMS[currentRoom].color}20, ${ROOMS[currentRoom].color}40)`,
                border: `2px solid ${ROOMS[currentRoom].color}60`
              }}
            >
              {roomIssues.map((issue) => (
                <motion.button
                  key={issue.id}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  whileHover={{ scale: issue.fixed ? 1 : 1.2 }}
                  style={{
                    position: 'absolute',
                    left: `${issue.x}%`,
                    top: `${issue.y}%`,
                    transform: 'translate(-50%, -50%)'
                  }}
                  className={`text-5xl transition ${issue.fixed ? 'opacity-30' : 'cursor-pointer animate-pulse'}`}
                  onClick={() => !issue.fixed && handleFix(issue.id)}
                  onMouseEnter={() => setShowTooltip(issue.id)}
                  onMouseLeave={() => setShowTooltip(null)}
                  disabled={issue.fixed}
                >
                  {ICONS[issue.type]}
                  
                  {showTooltip === issue.id && !issue.fixed && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-4 py-2 bg-black text-white text-xs font-bold rounded-lg whitespace-nowrap pointer-events-none z-10"
                    >
                      {issue.description} (+{issue.points})
                    </motion.div>
                  )}
                </motion.button>
              ))}
            </div>

            {/* Issue List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {roomIssues.map((issue) => (
                <div
                  key={issue.id}
                  className={`p-4 rounded-xl border-2 transition ${
                    issue.fixed
                      ? 'bg-green-500/10 border-green-500/30'
                      : 'bg-white/5 border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{ICONS[issue.type]}</span>
                      <div>
                        <div className="font-bold text-white">{issue.description}</div>
                        <div className="text-xs text-white/60">+{issue.points} points</div>
                      </div>
                    </div>
                    {issue.fixed ? (
                      <span className="text-green-400 font-bold">✓</span>
                    ) : (
                      <button
                        onClick={() => handleFix(issue.id)}
                        className="px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-bold text-sm hover:shadow-xl transition transform hover:scale-105"
                      >
                        Fix
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
