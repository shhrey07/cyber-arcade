"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

interface AttackWave {
  id: number;
  name: string;
  type: "brute" | "dictionary" | "rainbow" | "phishing";
  strength: number;
  icon: string;
}

const PASSWORD_RULES = [
  { id: "length", name: "At least 12 characters", points: 20, check: (pw: string) => pw.length >= 12 },
  { id: "upper", name: "Uppercase letters", points: 10, check: (pw: string) => /[A-Z]/.test(pw) },
  { id: "lower", name: "Lowercase letters", points: 10, check: (pw: string) => /[a-z]/.test(pw) },
  { id: "number", name: "Numbers", points: 10, check: (pw: string) => /[0-9]/.test(pw) },
  { id: "special", name: "Special characters (!@#$%)", points: 15, check: (pw: string) => /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(pw) },
  { id: "no-common", name: "Not a common password", points: 25, check: (pw: string) => !["password", "123456", "qwerty", "admin", "letmein", "welcome"].some(c => pw.toLowerCase().includes(c)) },
  { id: "no-personal", name: "No obvious personal info", points: 20, check: (pw: string) => !/(name|birthday|2024|2025)/i.test(pw) }
];

const ATTACK_WAVES: AttackWave[] = [
  { id: 1, name: "Brute Force - Weak", type: "brute", strength: 30, icon: "💥" },
  { id: 2, name: "Dictionary Attack", type: "dictionary", strength: 40, icon: "📚" },
  { id: 3, name: "Brute Force - Strong", type: "brute", strength: 50, icon: "💥💥" },
  { id: 4, name: "Rainbow Tables", type: "rainbow", strength: 60, icon: "🌈" },
  { id: 5, name: "Phishing Attempt", type: "phishing", strength: 70, icon: "🎣" },
  { id: 6, name: "Advanced Brute Force", type: "brute", strength: 80, icon: "💥💥💥" },
  { id: 7, name: "Credential Stuffing", type: "dictionary", strength: 85, icon: "🔓" },
  { id: 8, name: "Final Boss Attack", type: "brute", strength: 100, icon: "👹" }
];

export default function PasswordFortressGame() {
  const router = useRouter();
  const [gameState, setGameState] = useState<"intro" | "creating" | "defending" | "complete" | "failed">("intro");
  const [password, setPassword] = useState("");
  const [currentWave, setCurrentWave] = useState(0);
  const [fortressHealth, setFortressHealth] = useState(100);
  const [score, setScore] = useState(0);
  const [attackProgress, setAttackProgress] = useState(0);
  const [feedback, setFeedback] = useState("");

  const calculateStrength = () => {
    let strength = 0;
    PASSWORD_RULES.forEach(rule => {
      if (rule.check(password)) strength += rule.points;
    });
    return strength;
  };

  const strength = calculateStrength();

  const handleAttackComplete = useCallback(() => {
    const wave = ATTACK_WAVES[currentWave];
    const defense = strength;
    const damage = Math.max(0, wave.strength - defense);
    
    if (damage > 0) {
      setFortressHealth(h => {
        const newHealth = Math.max(0, h - damage);
        if (newHealth === 0) {
          setTimeout(() => setGameState("failed"), 500);
        }
        return newHealth;
      });
      setFeedback(`⚠️ Took ${damage} damage!`);
    } else {
      setScore(s => s + wave.strength);
      setFeedback(`✅ Defended! +${wave.strength} points`);
    }

    setTimeout(() => {
      setFeedback("");
      if (currentWave < ATTACK_WAVES.length - 1) {
        setCurrentWave(w => w + 1);
      } else {
        setTimeout(() => setGameState("complete"), 500);
      }
    }, 1500);
  }, [currentWave, strength, setFortressHealth, setFeedback, setScore, setCurrentWave, setGameState]);

  const handleStartDefense = () => {
    if (strength < 50) {
      alert("Your password is too weak! Need at least 50 strength to start.");
      return;
    }
    setGameState("defending");
  };

  useEffect(() => {
    if (gameState === "defending") {
      const interval = setInterval(() => {
        setAttackProgress(p => {
          if (p >= 100) {
            handleAttackComplete();
            return 0;
          }
          return p + 2;
        });
      }, 100);
      return () => clearInterval(interval);
    }
  }, [gameState, currentWave, handleAttackComplete]);



  if (gameState === "intro") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl w-full bg-white rounded-3xl p-8 shadow-2xl border-2 border-amber-200"
        >
          <div className="text-center mb-8">
            <div className="text-8xl mb-4">🔐</div>
            <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-orange-600 mb-3">
              Password Fortress
            </h1>
            <p className="text-xl text-gray-600">Build an unbreakable password. Defend against attacks.</p>
          </div>

          <div className="space-y-4 mb-8">
            <div className="flex gap-4 p-4 bg-amber-50 rounded-2xl">
              <span className="text-4xl">🏰</span>
              <div>
                <h3 className="font-black text-gray-800 mb-1">Build Your Fortress</h3>
                <p className="text-gray-600 text-sm">Create a strong password that meets security requirements</p>
              </div>
            </div>

            <div className="flex gap-4 p-4 bg-orange-50 rounded-2xl">
              <span className="text-4xl">⚔️</span>
              <div>
                <h3 className="font-black text-gray-800 mb-1">Defend Against Attacks</h3>
                <p className="text-gray-600 text-sm">8 waves of attacks: brute force, dictionary, rainbow tables, phishing</p>
              </div>
            </div>

            <div className="flex gap-4 p-4 bg-red-50 rounded-2xl">
              <span className="text-4xl">💪</span>
              <div>
                <h3 className="font-black text-gray-800 mb-1">Stronger Password = Better Defense</h3>
                <p className="text-gray-600 text-sm">Each security rule adds defense points</p>
              </div>
            </div>
          </div>

          <button
            onClick={() => setGameState("creating")}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-black text-xl shadow-xl hover:shadow-2xl transition transform hover:scale-105"
          >
            Start Building 🛠️
          </button>
        </motion.div>
      </div>
    );
  }

  if (gameState === "creating") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-3xl p-8 shadow-2xl border-2 border-amber-200 mb-6">
            <h2 className="text-4xl font-black text-gray-800 mb-6">Build Your Password Fortress</h2>

            {/* Password Input */}
            <div className="mb-8">
              <label className="block text-sm font-bold text-gray-700 mb-2">Your Password</label>
              <input
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-6 py-4 rounded-xl border-2 border-gray-300 focus:border-amber-500 focus:outline-none text-2xl font-mono"
                placeholder="Type your password..."
                autoFocus
              />
            </div>

            {/* Strength Meter */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-bold text-gray-700">Fortress Strength</span>
                <span className={`text-2xl font-black ${
                  strength >= 90 ? "text-green-600" :
                  strength >= 70 ? "text-amber-600" :
                  strength >= 50 ? "text-orange-600" :
                  "text-red-600"
                }`}>
                  {strength}/110
                </span>
              </div>
              <div className="h-6 bg-gray-200 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(strength / 110) * 100}%` }}
                  className={`h-full ${
                    strength >= 90 ? "bg-gradient-to-r from-green-500 to-emerald-500" :
                    strength >= 70 ? "bg-gradient-to-r from-amber-500 to-orange-500" :
                    strength >= 50 ? "bg-gradient-to-r from-orange-500 to-red-500" :
                    "bg-gradient-to-r from-red-500 to-rose-500"
                  }`}
                ></motion.div>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                {strength >= 90 ? "💪 Unbreakable!" :
                 strength >= 70 ? "👍 Strong" :
                 strength >= 50 ? "⚠️ Decent, but could be stronger" :
                 "❌ Too weak - need at least 50 to defend"}
              </p>
            </div>

            {/* Rules Checklist */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-8">
              {PASSWORD_RULES.map((rule) => {
                const passed = rule.check(password);
                return (
                  <div
                    key={rule.id}
                    className={`p-4 rounded-xl border-2 transition ${
                      passed
                        ? "bg-green-50 border-green-500"
                        : "bg-gray-50 border-gray-300"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{passed ? "✅" : "⭕"}</span>
                        <span className={`font-bold text-sm ${passed ? "text-green-700" : "text-gray-600"}`}>
                          {rule.name}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-gray-500">+{rule.points}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => setGameState("intro")}
                className="px-6 py-3 rounded-xl bg-gray-200 hover:bg-gray-300 font-bold transition"
              >
                ← Back
              </button>
              <button
                onClick={handleStartDefense}
                disabled={strength < 50}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-black text-lg disabled:opacity-30 disabled:cursor-not-allowed hover:shadow-xl transition"
              >
                Defend Against Attacks! 🛡️
              </button>
            </div>
          </div>

          {/* Password Tips */}
          <div className="bg-blue-50 rounded-2xl p-6 border-2 border-blue-200">
            <h3 className="font-black text-blue-800 mb-3 flex items-center gap-2">
              <span>💡</span>
              <span>Pro Tips</span>
            </h3>
            <ul className="space-y-2 text-sm text-blue-700">
              <li>✓ Use a passphrase: "Correct-Horse-Battery-Staple"</li>
              <li>✓ Mix upper/lower case, numbers, and special characters</li>
              <li>✓ Avoid common words and personal info</li>
              <li>✓ Longer is better (12+ characters)</li>
              <li>✓ Use a password manager in real life</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  if (gameState === "defending") {
    const wave = ATTACK_WAVES[currentWave];

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-6">
        {/* HUD */}
        <div className="max-w-4xl mx-auto mb-6">
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-xs text-white/60 font-bold mb-1">FORTRESS HEALTH</div>
                <div className="text-3xl font-black text-green-400">{fortressHealth}%</div>
              </div>
              <div>
                <div className="text-xs text-white/60 font-bold mb-1">DEFENSE</div>
                <div className="text-3xl font-black text-amber-400">{strength}</div>
              </div>
              <div>
                <div className="text-xs text-white/60 font-bold mb-1">WAVE</div>
                <div className="text-3xl font-black text-white">{currentWave + 1}/{ATTACK_WAVES.length}</div>
              </div>
              <div>
                <div className="text-xs text-white/60 font-bold mb-1">SCORE</div>
                <div className="text-3xl font-black text-purple-400">{score}</div>
              </div>
            </div>

            {/* Health Bar */}
            <div className="h-4 bg-gray-700 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all ${
                  fortressHealth > 60 ? "bg-green-500" :
                  fortressHealth > 30 ? "bg-amber-500" :
                  "bg-red-500"
                }`}
                style={{ width: `${fortressHealth}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Battle Scene */}
        <div className="max-w-4xl mx-auto">
          <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-12 border border-white/20 text-center">
            {feedback ? (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="mb-8"
              >
                <div className="text-6xl mb-4">{feedback.includes("✅") ? "✅" : "⚠️"}</div>
                <h2 className="text-3xl font-black text-white">{feedback}</h2>
              </motion.div>
            ) : (
              <>
                <div className="text-8xl mb-6">{wave.icon}</div>
                <h2 className="text-4xl font-black text-white mb-4">{wave.name}</h2>
                <p className="text-xl text-white/80 mb-8">Attack Strength: {wave.strength}</p>

                {/* Attack Progress */}
                <div className="max-w-md mx-auto">
                  <div className="h-6 bg-gray-700 rounded-full overflow-hidden mb-2">
                    <div
                      className="h-full bg-gradient-to-r from-red-500 to-rose-500 transition-all"
                      style={{ width: `${attackProgress}%` }}
                    ></div>
                  </div>
                  <p className="text-sm text-white/60">Attacking...</p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (gameState === "complete") {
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
              🏆
            </motion.div>
            <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-600 mb-3">
              Fortress Defended!
            </h1>
            <p className="text-xl text-gray-600">All attacks repelled!</p>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-gradient-to-br from-amber-100 to-orange-100 rounded-2xl p-6 text-center border-2 border-amber-200">
              <div className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-orange-600 mb-1">
                {score}
              </div>
              <div className="text-xs font-bold text-gray-600">SCORE</div>
            </div>
            <div className="bg-gradient-to-br from-green-100 to-emerald-100 rounded-2xl p-6 text-center border-2 border-green-200">
              <div className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-600 mb-1">
                {fortressHealth}%
              </div>
              <div className="text-xs font-bold text-gray-600">HEALTH</div>
            </div>
            <div className="bg-gradient-to-br from-purple-100 to-pink-100 rounded-2xl p-6 text-center border-2 border-purple-200">
              <div className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 mb-1">
                {strength}
              </div>
              <div className="text-xs font-bold text-gray-600">DEFENSE</div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-6 mb-8 border-2 border-blue-200">
            <h3 className="font-black text-gray-800 mb-3">🎓 What You Learned</h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-start gap-2">
                <span className="text-green-600">✓</span>
                <span>Longer passwords are exponentially stronger</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600">✓</span>
                <span>Mix character types for better security</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600">✓</span>
                <span>Avoid common words and personal information</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600">✓</span>
                <span>Use unique passwords for every account</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600">✓</span>
                <span>Enable two-factor authentication (2FA)</span>
              </li>
            </ul>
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

  if (gameState === "failed") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-rose-50 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl w-full bg-white rounded-3xl p-8 shadow-2xl border-2 border-red-200"
        >
          <div className="text-center mb-8">
            <div className="text-8xl mb-4">💔</div>
            <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-rose-600 mb-3">
              Fortress Breached!
            </h1>
            <p className="text-xl text-gray-600">Your password wasn't strong enough.</p>
          </div>

          <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-6 mb-8 border-2 border-amber-200">
            <h3 className="font-black text-gray-800 mb-3">💡 Tips to Improve</h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li>• Make your password longer (aim for 16+ characters)</li>
              <li>• Include all character types (upper, lower, numbers, symbols)</li>
              <li>• Use passphrases: multiple random words</li>
              <li>• Avoid common patterns and dictionary words</li>
            </ul>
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
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold hover:shadow-xl transition"
            >
              Try Again
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return null;
}