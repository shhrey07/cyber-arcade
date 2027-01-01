"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";

interface SecurityIssue {
  id: string;
  type: "unlocked_door" | "logged_in_pc" | "sensitive_doc" | "unsecured_device" | "open_window";
  description: string;
  points: number;
  fixed: boolean;
}

interface Floor {
  id: number;
  name: string;
  issues: SecurityIssue[];
  completed: boolean;
}

const FLOORS: Floor[] = [
  {
    id: 1,
    name: "Lobby",
    completed: false,
    issues: [
      { id: "1-1", type: "unlocked_door", description: "Main entrance unlocked", points: 20, fixed: false },
      { id: "1-2", type: "logged_in_pc", description: "Reception computer still logged in", points: 25, fixed: false },
      { id: "1-3", type: "sensitive_doc", description: "Visitor log left on counter", points: 15, fixed: false },
    ]
  },
  {
    id: 2,
    name: "Engineering",
    completed: false,
    issues: [
      { id: "2-1", type: "unsecured_device", description: "Laptop left charging unattended", points: 30, fixed: false },
      { id: "2-2", type: "logged_in_pc", description: "Workstation unlocked", points: 25, fixed: false },
      { id: "2-3", type: "open_window", description: "Window open near server rack", points: 20, fixed: false },
      { id: "2-4", type: "sensitive_doc", description: "Source code printout in trash", points: 35, fixed: false },
    ]
  },
  {
    id: 3,
    name: "Finance",
    completed: false,
    issues: [
      { id: "3-1", type: "logged_in_pc", description: "Banking portal still open", points: 40, fixed: false },
      { id: "3-2", type: "sensitive_doc", description: "Payroll spreadsheet on printer", points: 35, fixed: false },
      { id: "3-3", type: "unlocked_door", description: "Server room door ajar", points: 30, fixed: false },
    ]
  },
  {
    id: 4,
    name: "Executive",
    completed: false,
    issues: [
      { id: "4-1", type: "sensitive_doc", description: "Merger docs on CEO's desk", points: 50, fixed: false },
      { id: "4-2", type: "logged_in_pc", description: "Email client logged in", points: 30, fixed: false },
      { id: "4-3", type: "unsecured_device", description: "Executive tablet unlocked", points: 35, fixed: false },
    ]
  },
  {
    id: 5,
    name: "Data Center",
    completed: false,
    issues: [
      { id: "5-1", type: "unlocked_door", description: "Server room unlocked", points: 50, fixed: false },
      { id: "5-2", type: "logged_in_pc", description: "Admin console active", points: 60, fixed: false },
      { id: "5-3", type: "open_window", description: "Cooling vent cover missing", points: 25, fixed: false },
      { id: "5-4", type: "sensitive_doc", description: "Backup tapes not in safe", points: 40, fixed: false },
    ]
  }
];

const ISSUE_ICONS: Record<string, string> = {
  unlocked_door: "🚪",
  logged_in_pc: "💻",
  sensitive_doc: "📄",
  unsecured_device: "📱",
  open_window: "🪟"
};

const ISSUE_COLORS: Record<string, string> = {
  unlocked_door: "from-red-500 to-rose-600",
  logged_in_pc: "from-amber-500 to-orange-600",
  sensitive_doc: "from-purple-500 to-pink-600",
  unsecured_device: "from-blue-500 to-cyan-600",
  open_window: "from-green-500 to-emerald-600"
};

export default function OfficePatrolGame() {
  const router = useRouter();
  const [gameStarted, setGameStarted] = useState(false);
  const [currentFloor, setCurrentFloor] = useState(0);
  const [floors, setFloors] = useState<Floor[]>(FLOORS);
  const [score, setScore] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [showTutorial, setShowTutorial] = useState(true);
  const [streak, setStreak] = useState(0);
  const [comboMultiplier, setComboMultiplier] = useState(1);

  // Timer
  useEffect(() => {
    if (!gameStarted || gameOver) return;
    const interval = setInterval(() => {
      setTimeElapsed(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [gameStarted, gameOver]);

  const handleStartGame = () => {
    setShowTutorial(false);
    setGameStarted(true);
  };

  const handleFixIssue = (floorIndex: number, issueId: string) => {
    const newFloors = [...floors];
    const floor = newFloors[floorIndex];
    const issue = floor.issues.find(i => i.id === issueId);
    
    if (!issue || issue.fixed) return;

    issue.fixed = true;
    const pointsEarned = issue.points * comboMultiplier;
    setScore(prev => prev + pointsEarned);
    setStreak(prev => prev + 1);

    // Increase multiplier every 3 fixes
    if ((streak + 1) % 3 === 0) {
      setComboMultiplier(prev => Math.min(prev + 0.5, 3));
    }

    // Check if floor completed
    if (floor.issues.every(i => i.fixed)) {
      floor.completed = true;
    }

    setFloors(newFloors);

    // Check if game completed
    if (newFloors.every(f => f.completed)) {
      setTimeout(() => finishGame(), 1000);
    }
  };

  const finishGame = async () => {
    setGameOver(true);
    const now = new Date().getTime();

    // Save to Puter
    if (typeof window !== "undefined" && (window as unknown as { puter?: { auth: { getUser: () => Promise<{ username: string } | null> }; kv: { set: (k: string, v: unknown) => Promise<void>; get: (k: string) => Promise<unknown> } } }).puter) {
      const puter = (window as unknown as { puter: { auth: { getUser: () => Promise<{ username: string } | null> }; kv: { set: (k: string, v: unknown) => Promise<void>; get: (k: string) => Promise<unknown> } } }).puter;
      try {
        const user = await puter.auth.getUser();
        if (user) {
          // Save score to KV
          await puter.kv.set(`office-patrol-${now}`, {
            score,
            time: timeElapsed,
            username: user.username,
            timestamp: now
          });

          // Update leaderboard
          const leaderboardKey = "office-patrol-leaderboard";
          const existing = await puter.kv.get(leaderboardKey);
          const leaderboard = (Array.isArray(existing) ? existing : []) as Array<{ username: string; score: number; time: number; timestamp: number }>;
          leaderboard.push({
            username: user.username,
            score,
            time: timeElapsed,
            timestamp: now
          });
          leaderboard.sort((a, b) => b.score - a.score || a.time - b.time);
          await puter.kv.set(leaderboardKey, leaderboard.slice(0, 50));
        }
      } catch (error) {
        console.error("Failed to save score:", error);
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (showTutorial) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl w-full bg-slate-900/90 backdrop-blur-xl border-2 border-cyan-500/30 rounded-3xl p-8 shadow-2xl"
        >
          <div className="text-center mb-8">
            <div className="text-7xl mb-4">🏢</div>
            <h1 className="text-4xl font-black text-white mb-3">Office Patrol</h1>
            <p className="text-slate-300 text-lg">
              Everyone's gone home. Time to sweep the building.
            </p>
          </div>

          <div className="space-y-4 mb-8">
            <div className="flex items-start gap-4 p-4 bg-slate-800/50 rounded-xl">
              <span className="text-3xl">🎯</span>
              <div>
                <h3 className="font-bold text-white mb-1">Your Mission</h3>
                <p className="text-slate-300 text-sm">
                  Sweep all 5 floors and fix every security issue you find.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 bg-slate-800/50 rounded-xl">
              <span className="text-3xl">🔍</span>
              <div>
                <h3 className="font-bold text-white mb-1">Look For</h3>
                <p className="text-slate-300 text-sm">
                  Unlocked doors 🚪 • Logged-in computers 💻 • Sensitive documents 📄 • Unsecured devices 📱
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 bg-slate-800/50 rounded-xl">
              <span className="text-3xl">⚡</span>
              <div>
                <h3 className="font-bold text-white mb-1">Build Combos</h3>
                <p className="text-slate-300 text-sm">
                  Fix issues quickly to build a streak. Every 3 fixes increases your score multiplier!
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={handleStartGame}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white font-black text-xl transition transform hover:scale-105"
          >
            Start Patrol
          </button>
        </motion.div>
      </div>
    );
  }

  if (gameOver) {
    const maxScore = floors.reduce((sum, floor) => sum + floor.issues.reduce((s, i) => s + i.points, 0), 0);
    const perfection = score >= maxScore;

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl w-full bg-slate-900/90 backdrop-blur-xl border-2 border-cyan-500/30 rounded-3xl p-8 shadow-2xl"
        >
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="text-7xl mb-4"
            >
              {perfection ? "🏆" : "✅"}
            </motion.div>
            <h1 className="text-5xl font-black text-white mb-3">
              {perfection ? "Perfect Patrol!" : "Mission Complete!"}
            </h1>
            <p className="text-slate-300 text-lg">
              {perfection ? "Flawless security sweep!" : "Building secured."}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 rounded-xl p-6 text-center">
              <div className="text-4xl font-black text-cyan-400 mb-1">{score}</div>
              <div className="text-sm text-slate-300 font-bold">FINAL SCORE</div>
            </div>
            <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30 rounded-xl p-6 text-center">
              <div className="text-4xl font-black text-purple-400 mb-1">{formatTime(timeElapsed)}</div>
              <div className="text-sm text-slate-300 font-bold">TIME</div>
            </div>
          </div>

          <div className="space-y-3 mb-8">
            {floors.map((floor) => (
              <div key={floor.id} className="flex items-center justify-between p-4 bg-slate-800/50 rounded-xl">
                <span className="text-white font-bold">{floor.name}</span>
                <span className="text-green-400 font-bold">
                  {floor.issues.filter(i => i.fixed).length}/{floor.issues.length} ✓
                </span>
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => router.push("/")}
              className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold transition"
            >
              ← Home
            </button>
            <button
              onClick={() => window.location.reload()}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white font-bold transition"
            >
              Play Again
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const currentFloorData = floors[currentFloor];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 p-6">
      {/* Header */}
      <div className="max-w-6xl mx-auto mb-6">
        <div className="bg-slate-900/90 backdrop-blur-xl border-2 border-cyan-500/30 rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div>
                <div className="text-sm text-slate-400 font-bold mb-1">SCORE</div>
                <div className="text-3xl font-black text-cyan-400">{score}</div>
              </div>
              <div className="h-12 w-px bg-slate-700"></div>
              <div>
                <div className="text-sm text-slate-400 font-bold mb-1">TIME</div>
                <div className="text-2xl font-black text-white">{formatTime(timeElapsed)}</div>
              </div>
              <div className="h-12 w-px bg-slate-700"></div>
              <div>
                <div className="text-sm text-slate-400 font-bold mb-1">COMBO</div>
                <div className="text-2xl font-black text-amber-400">x{comboMultiplier.toFixed(1)}</div>
              </div>
            </div>

            <div className="text-right">
              <div className="text-sm text-slate-400 font-bold mb-1">FLOOR</div>
              <div className="text-3xl font-black text-white">{currentFloor + 1}/5</div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4">
            <div className="flex gap-1">
              {floors.map((floor, idx) => (
                <div
                  key={floor.id}
                  className={`flex-1 h-2 rounded-full transition ${
                    floor.completed
                      ? "bg-green-500"
                      : idx === currentFloor
                      ? "bg-cyan-500"
                      : "bg-slate-700"
                  }`}
                ></div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Game */}
      <div className="max-w-6xl mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentFloor}
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            className="bg-slate-900/90 backdrop-blur-xl border-2 border-cyan-500/30 rounded-2xl p-8"
          >
            <div className="mb-8">
              <h2 className="text-4xl font-black text-white mb-2">{currentFloorData.name}</h2>
              <p className="text-slate-300">
                Find and fix all security issues on this floor
              </p>
            </div>

            {/* Issues Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              {currentFloorData.issues.map((issue) => (
                <motion.div
                  key={issue.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`relative overflow-hidden rounded-xl border-2 p-6 transition ${
                    issue.fixed
                      ? "bg-green-500/10 border-green-500/30"
                      : `bg-gradient-to-br ${ISSUE_COLORS[issue.type]}/10 border-${ISSUE_COLORS[issue.type].split(' ')[1].replace('to-', '')}/30`
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="text-5xl">{ISSUE_ICONS[issue.type]}</div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-white mb-1">{issue.description}</h3>
                      <div className="flex items-center gap-3 mb-4">
                        <span className="text-sm font-bold text-amber-400">+{issue.points} pts</span>
                        {comboMultiplier > 1 && !issue.fixed && (
                          <span className="text-xs font-bold text-purple-400">
                            (x{comboMultiplier} = +{issue.points * comboMultiplier})
                          </span>
                        )}
                      </div>
                      {!issue.fixed ? (
                        <button
                          onClick={() => handleFixIssue(currentFloor, issue.id)}
                          className="px-6 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white font-bold text-sm transition transform hover:scale-105"
                        >
                          Fix Issue
                        </button>
                      ) : (
                        <div className="flex items-center gap-2 text-green-400 font-bold">
                          <span>✓</span>
                          <span>Fixed</span>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Floor Navigation */}
            <div className="flex gap-3">
              <button
                onClick={() => setCurrentFloor(Math.max(0, currentFloor - 1))}
                disabled={currentFloor === 0}
                className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed text-white font-bold transition"
              >
                ← Previous Floor
              </button>
              <button
                onClick={() => setCurrentFloor(Math.min(floors.length - 1, currentFloor + 1))}
                disabled={currentFloor === floors.length - 1}
                className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 disabled:opacity-30 disabled:cursor-not-allowed text-white font-bold transition"
              >
                Next Floor →
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
