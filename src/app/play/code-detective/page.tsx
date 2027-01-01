"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

interface CodeSnippet {
  id: number;
  language: string;
  code: string;
  vulnerability: string;
  description: string;
  severity: "low" | "medium" | "high" | "critical";
  hint: string;
  fix: string;
}

type Difficulty = "easy" | "medium" | "hard";

const CODE_SNIPPETS: Record<Difficulty, CodeSnippet[]> = {
  easy: [
    {
      id: 1,
      language: "SQL",
      code: `SELECT * FROM users 
WHERE username = '${req.query.username}'
  AND password = '${req.query.password}';`,
      vulnerability: "SQL Injection",
      description: "Direct string concatenation in SQL query allows injection attacks",
      severity: "critical",
      hint: "User input is directly inserted into the query without sanitization",
      fix: "USE prepared statements with parameterized queries"
    },
    {
      id: 2,
      language: "JavaScript",
      code: `document.getElementById('greeting').innerHTML = 
  'Hello ' + userInput;`,
      vulnerability: "XSS (Cross-Site Scripting)",
      description: "Unsanitized user input rendered as HTML allows script injection",
      severity: "high",
      hint: "innerHTML can execute malicious scripts from user input",
      fix: "USE textContent instead of innerHTML, or sanitize input"
    },
    {
      id: 3,
      language: "Python",
      code: `import pickle
data = pickle.loads(request.data)
return data`,
      vulnerability: "Insecure Deserialization",
      description: "Unpickling untrusted data can execute arbitrary code",
      severity: "critical",
      hint: "pickle.loads() can execute malicious code during deserialization",
      fix: "USE JSON or validate/sanitize before unpickling"
    }
  ],
  medium: [
    {
      id: 4,
      language: "JavaScript",
      code: `const token = Math.random().toString(36);
localStorage.setItem('authToken', token);`,
      vulnerability: "Weak Random Token",
      description: "Math.random() is not cryptographically secure for tokens",
      severity: "high",
      hint: "Math.random() is predictable and not suitable for security",
      fix: "USE crypto.getRandomValues() or crypto.randomUUID()"
    },
    {
      id: 5,
      language: "PHP",
      code: `<?php
$file = $_GET['page'];
include($file . '.php');
?>`,
      vulnerability: "Path Traversal / LFI",
      description: "Unvalidated file inclusion allows reading arbitrary files",
      severity: "critical",
      hint: "Attacker can use ../ to access files outside intended directory",
      fix: "VALIDATE input against whitelist, use basename(), check path"
    },
    {
      id: 6,
      language: "Java",
      code: `String password = request.getParameter("password");
if (password.equals("admin123")) {
    grantAccess();
}`,
      vulnerability: "Hardcoded Credentials",
      description: "Password stored directly in source code",
      severity: "critical",
      hint: "Hardcoded secrets are visible to anyone with code access",
      fix: "USE environment variables or secure secret management"
    }
  ],
  hard: [
    {
      id: 7,
      language: "JavaScript",
      code: `app.post('/api/user', (req, res) => {
  const user = { ...req.body, role: 'user' };
  db.save(user);
  res.json(user);
});`,
      vulnerability: "Mass Assignment",
      description: "Spreading req.body allows attackers to set role=admin",
      severity: "high",
      hint: "Attacker can add { role: 'admin' } to request body",
      fix: "WHITELIST allowed fields, never spread untrusted input"
    },
    {
      id: 8,
      language: "Python",
      code: `@app.route('/admin')
def admin_panel():
    if request.headers.get('X-Admin') == 'true':
        return render_template('admin.html')`,
      vulnerability: "Weak Authorization",
      description: "Custom header check can be easily bypassed by attackers",
      severity: "critical",
      hint: "Anyone can add X-Admin: true header to their request",
      fix: "USE proper session-based authentication with role checks"
    },
    {
      id: 9,
      language: "JavaScript",
      code: `fetch('/api/data', {
  method: 'POST',
  credentials: 'include',
  // No CSRF token
  body: JSON.stringify(data)
});`,
      vulnerability: "CSRF (Cross-Site Request Forgery)",
      description: "State-changing request without CSRF protection",
      severity: "medium",
      hint: "Malicious site can trigger this request with user's cookies",
      fix: "IMPLEMENT CSRF tokens or SameSite cookie attribute"
    }
  ]
};

export default function CodeDetectivePage() {
  const [gameState, setGameState] = useState<"intro" | "playing" | "complete">("intro");
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [selectedVuln, setSelectedVuln] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [foundVulns, setFoundVulns] = useState<string[]>([]);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [showHint, setShowHint] = useState(false);

  const currentSnippets = CODE_SNIPPETS[difficulty];
  const currentSnippet = currentSnippets[currentIndex];
  const totalSnippets = currentSnippets.length;

  // Timer
  useEffect(() => {
    if (gameState === "playing" && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
    if (timeLeft === 0 && gameState === "playing") {
      setGameState("complete");
    }
  }, [timeLeft, gameState]);

  const vulnerabilityOptions = [
    "SQL Injection",
    "XSS (Cross-Site Scripting)",
    "CSRF (Cross-Site Request Forgery)",
    "Insecure Deserialization",
    "Path Traversal / LFI",
    "Hardcoded Credentials",
    "Weak Random Token",
    "Mass Assignment",
    "Weak Authorization",
    "No vulnerability (Code is safe)"
  ];

  const handleSubmit = () => {
    if (!selectedVuln) return;

    const correct = selectedVuln === currentSnippet.vulnerability;
    setIsCorrect(correct);
    setShowFeedback(true);

    if (correct) {
      const basePoints = difficulty === "easy" ? 100 : difficulty === "medium" ? 200 : 300;
      const hintPenalty = showHint ? 20 : 0;
      const points = basePoints - hintPenalty;
      setScore(score + points);
      setFoundVulns([...foundVulns, currentSnippet.vulnerability]);
    }

    setTimeout(() => {
      if (currentIndex < totalSnippets - 1) {
        setCurrentIndex(currentIndex + 1);
        setSelectedVuln(null);
        setShowFeedback(false);
        setShowHint(false);
      } else {
        setGameState("complete");
      }
    }, 3000);
  };

  const handleUseHint = () => {
    if (!showHint) {
      setShowHint(true);
      setHintsUsed(hintsUsed + 1);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical": return "text-red-600 bg-red-100";
      case "high": return "text-orange-600 bg-orange-100";
      case "medium": return "text-yellow-600 bg-yellow-100";
      case "low": return "text-blue-600 bg-blue-100";
      default: return "text-gray-600 bg-gray-100";
    }
  };

  const getDifficultyBadge = (diff: Difficulty) => {
    const colors = {
      easy: "bg-green-100 text-green-700",
      medium: "bg-yellow-100 text-yellow-700",
      hard: "bg-red-100 text-red-700"
    };
    return colors[diff];
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const accuracy = foundVulns.length > 0 
    ? Math.round((foundVulns.length / (currentIndex + (gameState === "complete" ? 1 : 0))) * 100)
    : 0;

  // Intro Screen
  if (gameState === "intro") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <header className="bg-black/50 backdrop-blur-lg border-b border-purple-500/30">
          <div className="container mx-auto px-6 py-4">
            <Link href="/" className="flex items-center gap-3 w-fit">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <span className="text-2xl">🕵️</span>
              </div>
              <h1 className="text-xl font-black text-white">CODE DETECTIVE</h1>
            </Link>
          </div>
        </header>

        <div className="container mx-auto px-6 py-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto"
          >
            <div className="text-center mb-12">
              <div className="text-8xl mb-6">🕵️‍♂️</div>
              <h2 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400 mb-4">
                Code Detective
              </h2>
              <p className="text-xl text-gray-300 mb-8">
                Hunt down security vulnerabilities hiding in code
              </p>
            </div>

            {/* Difficulty Selection */}
            <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 mb-8 border border-white/20">
              <h3 className="text-2xl font-bold text-white mb-6 text-center">
                Choose Your Difficulty
              </h3>
              <div className="grid grid-cols-3 gap-4">
                {(["easy", "medium", "hard"] as Difficulty[]).map((diff) => (
                  <button
                    key={diff}
                    onClick={() => setDifficulty(diff)}
                    className={`p-6 rounded-2xl border-3 transition-all transform hover:scale-105 ${
                      difficulty === diff
                        ? "border-cyan-400 bg-cyan-400/20 scale-105"
                        : "border-white/20 bg-white/5 hover:bg-white/10"
                    }`}
                  >
                    <div className="text-4xl mb-3">
                      {diff === "easy" ? "🎯" : diff === "medium" ? "🔥" : "💀"}
                    </div>
                    <div className="font-bold text-white capitalize mb-2">{diff}</div>
                    <div className="text-sm text-gray-300">
                      {diff === "easy" && `${CODE_SNIPPETS.easy.length} snippets`}
                      {diff === "medium" && `${CODE_SNIPPETS.medium.length} snippets`}
                      {diff === "hard" && `${CODE_SNIPPETS.hard.length} snippets`}
                    </div>
                    <div className={`text-xs mt-2 px-3 py-1 rounded-full inline-block ${getDifficultyBadge(diff)}`}>
                      {diff === "easy" && "100 pts/vuln"}
                      {diff === "medium" && "200 pts/vuln"}
                      {diff === "hard" && "300 pts/vuln"}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* How to Play */}
            <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 mb-8 border border-white/20">
              <h3 className="text-2xl font-bold text-white mb-6">🎯 How to Play</h3>
              <div className="space-y-4 text-gray-300">
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-cyan-500 flex items-center justify-center text-white font-bold flex-shrink-0">
                    1
                  </div>
                  <p>Review each code snippet carefully for security vulnerabilities</p>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-cyan-500 flex items-center justify-center text-white font-bold flex-shrink-0">
                    2
                  </div>
                  <p>Identify the type of vulnerability (SQL Injection, XSS, etc.)</p>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-cyan-500 flex items-center justify-center text-white font-bold flex-shrink-0">
                    3
                  </div>
                  <p>Use hints if you're stuck (small point penalty)</p>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-cyan-500 flex items-center justify-center text-white font-bold flex-shrink-0">
                    4
                  </div>
                  <p>Complete all snippets before time runs out (5 minutes)</p>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                setGameState("playing");
                setTimeLeft(300);
                setCurrentIndex(0);
                setScore(0);
                setFoundVulns([]);
                setHintsUsed(0);
              }}
              className="w-full py-6 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-xl font-black hover:shadow-2xl hover:shadow-cyan-500/50 transition-all transform hover:scale-105"
            >
              🕵️ START INVESTIGATION
            </button>
          </motion.div>
        </div>
      </div>
    );
  }

  // Playing Screen
  if (gameState === "playing") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <header className="bg-black/50 backdrop-blur-lg border-b border-purple-500/30 sticky top-0 z-50">
          <div className="container mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                    <span className="text-2xl">🕵️</span>
                  </div>
                  <h1 className="text-xl font-black text-white">CODE DETECTIVE</h1>
                </div>
                <div className={`px-4 py-2 rounded-xl font-bold ${getDifficultyBadge(difficulty)}`}>
                  {difficulty.toUpperCase()}
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="bg-white/10 px-4 py-2 rounded-xl">
                  <span className="text-cyan-400 font-bold">⏱ {formatTime(timeLeft)}</span>
                </div>
                <div className="bg-white/10 px-4 py-2 rounded-xl">
                  <span className="text-yellow-400 font-bold">⭐ {score}</span>
                </div>
                <div className="bg-white/10 px-4 py-2 rounded-xl">
                  <span className="text-white font-bold">{currentIndex + 1}/{totalSnippets}</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-6 py-8">
          <div className="max-w-5xl mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentIndex}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 border border-white/20"
              >
                {/* Code Snippet */}
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-white">Snippet #{currentIndex + 1}</h3>
                    <div className="px-3 py-1 rounded-lg bg-slate-800 text-cyan-400 font-mono text-sm">
                      {currentSnippet.language}
                    </div>
                  </div>
                  <div className="bg-slate-900 rounded-2xl p-6 font-mono text-sm overflow-x-auto border border-cyan-500/30">
                    <pre className="text-green-400 whitespace-pre-wrap">{currentSnippet.code}</pre>
                  </div>
                </div>

                {/* Hint Button */}
                {!showHint && (
                  <button
                    onClick={handleUseHint}
                    className="mb-4 px-4 py-2 rounded-xl bg-yellow-500/20 text-yellow-400 border border-yellow-500/50 hover:bg-yellow-500/30 transition"
                  >
                    💡 Use Hint (-20 points)
                  </button>
                )}

                {/* Hint Display */}
                {showHint && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 p-4 rounded-xl bg-yellow-500/20 border border-yellow-500/50"
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-2xl">💡</span>
                      <div>
                        <div className="font-bold text-yellow-400 mb-1">Hint:</div>
                        <div className="text-yellow-200">{currentSnippet.hint}</div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Vulnerability Options */}
                <div className="mb-6">
                  <h4 className="text-lg font-bold text-white mb-4">What vulnerability is present?</h4>
                  <div className="grid grid-cols-2 gap-3">
                    {vulnerabilityOptions.map((option) => (
                      <button
                        key={option}
                        onClick={() => !showFeedback && setSelectedVuln(option)}
                        disabled={showFeedback}
                        className={`p-4 rounded-xl border-2 text-left transition ${
                          selectedVuln === option
                            ? "border-cyan-400 bg-cyan-400/20"
                            : "border-white/20 bg-white/5 hover:bg-white/10"
                        } ${showFeedback ? "opacity-50 cursor-not-allowed" : ""}`}
                      >
                        <div className="text-white font-semibold">{option}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Submit Button */}
                {!showFeedback && (
                  <button
                    onClick={handleSubmit}
                    disabled={!selectedVuln}
                    className={`w-full py-4 rounded-2xl text-white text-lg font-bold transition ${
                      selectedVuln
                        ? "bg-gradient-to-r from-cyan-500 to-blue-500 hover:shadow-xl"
                        : "bg-gray-600 cursor-not-allowed opacity-50"
                    }`}
                  >
                    Submit Answer
                  </button>
                )}

                {/* Feedback */}
                {showFeedback && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`p-6 rounded-2xl ${
                      isCorrect ? "bg-green-500/20 border-2 border-green-500" : "bg-red-500/20 border-2 border-red-500"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div className="text-5xl">{isCorrect ? "✅" : "❌"}</div>
                      <div className="flex-1">
                        <h4 className={`text-2xl font-bold mb-2 ${isCorrect ? "text-green-400" : "text-red-400"}`}>
                          {isCorrect ? "Correct!" : "Incorrect"}
                        </h4>
                        <div className="text-white mb-3">
                          <strong>Vulnerability:</strong> {currentSnippet.vulnerability}
                        </div>
                        <div className="text-white mb-3">
                          <strong>Description:</strong> {currentSnippet.description}
                        </div>
                        <div className="bg-black/30 p-4 rounded-xl">
                          <div className="text-green-400 font-bold mb-2">✓ How to Fix:</div>
                          <div className="text-gray-300">{currentSnippet.fix}</div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    );
  }

  // Complete Screen
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <header className="bg-black/50 backdrop-blur-lg border-b border-purple-500/30">
        <div className="container mx-auto px-6 py-4">
          <Link href="/" className="flex items-center gap-3 w-fit">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
              <span className="text-2xl">🕵️</span>
            </div>
            <h1 className="text-xl font-black text-white">CODE DETECTIVE</h1>
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl mx-auto text-center"
        >
          <div className="text-8xl mb-6">🏆</div>
          <h2 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-400 mb-4">
            Investigation Complete!
          </h2>
          
          <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 mb-8 border border-white/20">
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div>
                <div className="text-5xl font-black text-yellow-400 mb-2">{score}</div>
                <div className="text-gray-300">Total Score</div>
              </div>
              <div>
                <div className="text-5xl font-black text-green-400 mb-2">{accuracy}%</div>
                <div className="text-gray-300">Accuracy</div>
              </div>
              <div>
                <div className="text-5xl font-black text-cyan-400 mb-2">{foundVulns.length}/{totalSnippets}</div>
                <div className="text-gray-300">Found</div>
              </div>
              <div>
                <div className="text-5xl font-black text-purple-400 mb-2">{hintsUsed}</div>
                <div className="text-gray-300">Hints Used</div>
              </div>
            </div>

            <div className={`px-4 py-2 rounded-xl font-bold inline-block ${getDifficultyBadge(difficulty)}`}>
              {difficulty.toUpperCase()} MODE
            </div>
          </div>

          <div className="flex gap-4">
            <button
              onClick={() => {
                setGameState("intro");
                setCurrentIndex(0);
                setScore(0);
                setFoundVulns([]);
                setHintsUsed(0);
                setShowHint(false);
              }}
              className="flex-1 py-4 rounded-2xl bg-white/10 border-2 border-white/20 text-white font-bold hover:bg-white/20 transition"
            >
              🔄 Play Again
            </button>
            <Link
              href="/"
              className="flex-1 py-4 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold hover:shadow-xl transition text-center"
            >
              🏠 Back Home
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
