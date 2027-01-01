"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";

// Puter types handled by provider

export default function HomePage() {
  const [user, setUser] = useState<{ username?: string } | null>(null);

  const checkAuth = async () => {
    try {
      if (typeof window !== "undefined" && (window as Window & { puter?: any }).puter) {
        const currentUser = await (window as Window & { puter?: any }).puter.auth.getUser();
        setUser(currentUser);
      }
    } catch (error) {
      console.log("Not signed in");
    }
  };

  useEffect(() => {
    void checkAuth();
  }, []);

  const handleSignIn = async () => {
    try {
      if (typeof window !== "undefined" && (window as Window & { puter?: any }).puter) {
        const signedInUser = await (window as Window & { puter?: any }).puter.auth.signIn();
        setUser(signedInUser);
      }
    } catch (error) {
      console.error("Sign in failed:", error);
    }
  };

  const games = [
    {
      id: "security-sweep",
      name: "Security Sweep",
      tagline: "Find what's left unsecured",
      description: "After-hours office patrol. Lock doors, log out computers, secure documents.",
      icon: "🏢",
      color: "from-blue-400 to-cyan-500",
      difficulty: "Beginner",
      time: "8 min",
      players: "2,341"
    },
    {
      id: "phish-hunter",
      name: "Phish Hunter", 
      tagline: "Catch the scammers",
      description: "15 emails hit your inbox. Spot the phish, report the threats, save the company.",
      icon: "🎣",
      color: "from-rose-400 to-pink-500",
      difficulty: "Beginner",
      time: "10 min",
      players: "3,127"
    },
    {
      id: "password-fortress",
      name: "Password Fortress",
      tagline: "Build unbreakable defenses",
      description: "Create strong passwords and defend against brute force attacks.",
      icon: "🔐",
      color: "from-amber-400 to-orange-500",
      difficulty: "Beginner",
      time: "8 min",
      players: "1,892"
    },
    {
      id: "code-detective",
      name: "Code Detective",
      tagline: "Find the security bugs",
      description: "Review code snippets, spot vulnerabilities, fix security flaws.",
      icon: "🔍",
      color: "from-purple-400 to-indigo-500",
      difficulty: "Intermediate",
      time: "12 min",
      players: "1,445"
    },
    {
      id: "network-defender",
      name: "Network Defender",
      tagline: "Stop the attack waves",
      description: "Deploy firewalls and security controls. Survive 12 waves of cyber attacks.",
      icon: "🛡️",
      color: "from-green-400 to-emerald-500",
      difficulty: "Intermediate",
      time: "15 min",
      players: "2,018"
    },
    {
      id: "breach-response",
      name: "Breach Response",
      tagline: "Contain the damage",
      description: "Active data breach in progress. Contain it, preserve evidence, report to stakeholders.",
      icon: "🚨",
      color: "from-red-400 to-rose-500",
      difficulty: "Advanced",
      time: "18 min",
      players: "891"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-lg border-b border-purple-100 sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center transform -rotate-6 shadow-lg">
                  <span className="text-3xl">🛡️</span>
                </div>
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-yellow-400 rounded-full border-2 border-white"></div>
              </div>
              <div>
                <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
                  CYBER ARCADE
                </h1>
                <p className="text-xs text-purple-600 font-bold">Learn • Play • Secure</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {user ? (
                <>
                  <Link
                    href="/leaderboard"
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 text-white font-bold text-sm shadow-lg hover:shadow-xl transition transform hover:scale-105"
                  >
                    🏆 Leaderboard
                  </Link>
                  <Link
                    href="/profile"
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold text-sm shadow-lg hover:shadow-xl transition transform hover:scale-105"
                  >
                    {user.username}
                  </Link>
                </>
              ) : (
                <button
                  onClick={handleSignIn}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold shadow-lg hover:shadow-xl transition transform hover:scale-105"
                >
                  Sign In to Save Progress
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="container mx-auto px-6 pt-16 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-4xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/60 backdrop-blur-sm border border-purple-200 mb-6">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            <span className="text-sm font-bold text-purple-600">18 FREE GAMES • NO DOWNLOAD • NO ACCOUNT</span>
          </div>

          <h2 className="text-6xl md:text-7xl font-black mb-6 leading-tight">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600">
              Cybersecurity
            </span>
            <br />
            <span className="text-gray-800">Made Fun</span>
          </h2>

          <p className="text-xl text-gray-600 mb-10 leading-relaxed">
            Learn real security skills through quick, addictive games.
            <br />
            8-15 minutes per run. Top-50 leaderboards. Earn certificates.
          </p>

          <div className="flex flex-wrap gap-4 justify-center">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-4 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-black text-lg shadow-2xl hover:shadow-purple-500/50 transition"
              onClick={() => document.getElementById('games')?.scrollIntoView({ behavior: 'smooth' })}
            >
              🎮 Browse Games
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-4 rounded-2xl bg-white text-purple-600 font-black text-lg shadow-xl hover:shadow-2xl transition border-2 border-purple-200"
              onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
            >
              How It Works
            </motion.button>
          </div>
        </motion.div>
      </section>

      {/* Games Grid */}
      <section id="games" className="container mx-auto px-6 pb-20">
        <div className="text-center mb-12">
          <h3 className="text-4xl font-black text-gray-800 mb-4">Choose Your Mission</h3>
          <p className="text-lg text-gray-600">Every game teaches real security habits that stick</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {games.map((game, idx) => (
            <motion.div
              key={game.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <Link href={`/play/${game.id}`}>
                <div className="group relative bg-white rounded-3xl p-6 border-2 border-purple-100 hover:border-purple-300 shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-2 overflow-hidden">
                  {/* Background Gradient */}
                  <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-20 bg-gradient-to-br ${game.color}`}></div>
                  
                  <div className="relative">
                    {/* Icon */}
                    <div className="text-6xl mb-4 transform group-hover:scale-110 transition">{game.icon}</div>

                    {/* Title */}
                    <h4 className="text-2xl font-black text-gray-800 mb-1 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-purple-600 group-hover:to-pink-600 transition">
                      {game.name}
                    </h4>
                    <p className="text-sm font-bold text-purple-600 mb-3">{game.tagline}</p>
                    
                    {/* Description */}
                    <p className="text-gray-600 text-sm mb-4 leading-relaxed">{game.description}</p>

                    {/* Meta */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        game.difficulty === 'Beginner' ? 'bg-green-100 text-green-700' :
                        game.difficulty === 'Intermediate' ? 'bg-amber-100 text-amber-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {game.difficulty}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-xs font-bold">
                        ⏱️ {game.time}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-xs font-bold">
                        👥 {game.players}
                      </span>
                    </div>

                    {/* CTA */}
                    <div className="flex items-center gap-2 text-purple-600 font-bold group-hover:gap-3 transition-all">
                      <span>Play Now</span>
                      <span className="transform group-hover:translate-x-1 transition">→</span>
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="bg-gradient-to-br from-purple-100 to-pink-100 py-20">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h3 className="text-4xl font-black text-gray-800 mb-4">How It Works</h3>
            <p className="text-lg text-gray-600">From first click to certified expert</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 max-w-6xl mx-auto">
            {[
              { icon: "🎯", title: "Pick a Game", desc: "Choose from 18 free cybersecurity games" },
              { icon: "🎮", title: "Play & Learn", desc: "Every move teaches real security habits" },
              { icon: "🏆", title: "Climb the Board", desc: "Finish in top 50, claim your spot" },
              { icon: "🎓", title: "Get Certified", desc: "Earn verifiable certificates" }
            ].map((step, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="text-center"
              >
                <div className="w-20 h-20 mx-auto mb-4 rounded-3xl bg-white shadow-xl flex items-center justify-center text-4xl transform hover:scale-110 transition">
                  {step.icon}
                </div>
                <h4 className="text-xl font-black text-gray-800 mb-2">{step.title}</h4>
                <p className="text-gray-600 text-sm">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-purple-100 py-12">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto">
            {/* Top Section */}
            <div className="text-center mb-8">
              <div className="flex items-center justify-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center transform -rotate-6 shadow-lg">
                  <span className="text-2xl">🛡️</span>
                </div>
                <span className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
                  CYBER ARCADE
                </span>
              </div>
              <p className="text-gray-600 text-sm mb-2">
                Learn cybersecurity through premium arcade games
              </p>
            </div>

            {/* Links Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8 text-center md:text-left">
              <div>
                <h3 className="font-black text-gray-800 mb-3 text-sm">GAMES</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li><Link href="/play/security-sweep" className="hover:text-purple-600 transition">Security Sweep</Link></li>
                  <li><Link href="/play/phish-hunter" className="hover:text-purple-600 transition">Phish Hunter</Link></li>
                  <li><Link href="/play/password-fortress" className="hover:text-purple-600 transition">Password Fortress</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="font-black text-gray-800 mb-3 text-sm">RESOURCES</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li><Link href="/leaderboard" className="hover:text-purple-600 transition">Leaderboard</Link></li>
                  <li><Link href="/field-manual" className="hover:text-purple-600 transition">Field Manual</Link></li>
                  <li><a href="https://github.com/shhrey07/cyber-arcade" target="_blank" rel="noopener noreferrer" className="hover:text-purple-600 transition">GitHub</a></li>
                </ul>
              </div>
              <div>
                <h3 className="font-black text-gray-800 mb-3 text-sm">ABOUT</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center justify-center md:justify-start gap-2">
                    <span>Built by</span>
                    <a 
                      href="https://github.com/shhrey07" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="font-bold text-purple-600 hover:text-purple-700 transition inline-flex items-center gap-1"
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd"/>
                      </svg>
                      @shhrey07
                    </a>
                  </li>
                  <li className="text-xs text-gray-500">Powered by Puter.js</li>
                  <li className="text-xs text-gray-500">No API keys required</li>
                </ul>
              </div>
            </div>

            {/* Bottom Section */}
            <div className="border-t border-gray-200 pt-8 text-center">
              <p className="text-xs text-gray-500 mb-2">
                © 2024 Cyber Arcade. Open source and free to use.
              </p>
              <div className="flex items-center justify-center gap-4 text-xs text-gray-400">
                <a 
                  href="https://github.com/shhrey07/cyber-arcade" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="hover:text-purple-600 transition inline-flex items-center gap-1"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd"/>
                  </svg>
                  View Source
                </a>
                <span>•</span>
                <a 
                  href="https://github.com/shhrey07/cyber-arcade/issues" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="hover:text-purple-600 transition"
                >
                  Report Issue
                </a>
                <span>•</span>
                <a 
                  href="https://github.com/shhrey07/cyber-arcade#readme" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="hover:text-purple-600 transition"
                >
                  Docs
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
