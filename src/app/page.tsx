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
      <motion.header 
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 100, damping: 20 }}
        className="bg-white/80 backdrop-blur-lg border-b border-purple-100 sticky top-0 z-50"
      >
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <motion.div 
              className="flex items-center gap-3"
              whileHover={{ scale: 1.05 }}
            >
              <div className="relative">
                <motion.div 
                  className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center transform -rotate-6 shadow-lg"
                  whileHover={{ rotate: 0 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <span className="text-3xl">🛡️</span>
                </motion.div>
                <motion.div 
                  className="absolute -top-1 -right-1 w-5 h-5 bg-yellow-400 rounded-full border-2 border-white"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                ></motion.div>
              </div>
              <div>
                <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
                  CYBER ARCADE
                </h1>
                <p className="text-xs text-purple-600 font-bold">Learn • Play • Secure</p>
              </div>
            </motion.div>

            <div className="flex items-center gap-4">
              {user ? (
                <>
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Link
                      href="/leaderboard"
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 text-white font-bold text-sm shadow-lg hover:shadow-xl transition"
                    >
                      🏆 Leaderboard
                    </Link>
                  </motion.div>
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Link
                      href="/profile"
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold text-sm shadow-lg hover:shadow-xl transition"
                    >
                      {user.username}
                    </Link>
                  </motion.div>
                </>
              ) : (
                <motion.button
                  onClick={handleSignIn}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold shadow-lg hover:shadow-xl transition"
                >
                  Sign In to Save Progress
                </motion.button>
              )}
            </div>
          </div>
        </div>
      </motion.header>

      {/* Hero */}
      <section className="container mx-auto px-6 pt-16 pb-12 relative overflow-hidden">
        {/* Floating Elements Background */}
        <motion.div
          className="absolute top-20 left-10 w-32 h-32 rounded-full bg-purple-300/20 blur-3xl"
          animate={{
            y: [0, 30, 0],
            x: [0, 20, 0],
          }}
          transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute bottom-20 right-10 w-40 h-40 rounded-full bg-pink-300/20 blur-3xl"
          animate={{
            y: [0, -40, 0],
            x: [0, -20, 0],
          }}
          transition={{ repeat: Infinity, duration: 10, ease: "easeInOut" }}
        />
        
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-center max-w-4xl mx-auto relative z-10"
        >
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/60 backdrop-blur-sm border border-purple-200 mb-6 shadow-lg"
          >
            <motion.span 
              className="w-2 h-2 rounded-full bg-green-500"
              animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
            />
            <span className="text-sm font-bold text-purple-600">18 FREE GAMES • NO DOWNLOAD • NO ACCOUNT</span>
          </motion.div>

          <motion.h2 
            className="text-6xl md:text-7xl font-black mb-6 leading-tight"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
          >
            <motion.span 
              className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600"
              animate={{ backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }}
              transition={{ repeat: Infinity, duration: 5 }}
            >
              Cybersecurity
            </motion.span>
            <br />
            <motion.span 
              className="inline-block text-gray-800"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
            >
              Made Fun
            </motion.span>
          </motion.h2>

          <motion.p 
            className="text-xl text-gray-600 mb-10 leading-relaxed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.8 }}
          >
            Learn real security skills through quick, addictive games.
            <br />
            8-15 minutes per run. Top-50 leaderboards. Earn certificates.
          </motion.p>

          <motion.div 
            className="flex flex-wrap gap-4 justify-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: "0 20px 40px rgba(168, 85, 247, 0.4)" }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-4 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-black text-lg shadow-2xl transition"
              onClick={() => document.getElementById('games')?.scrollIntoView({ behavior: 'smooth' })}
            >
              <motion.span
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ repeat: Infinity, duration: 2, repeatDelay: 3 }}
                className="inline-block mr-2"
              >
                🎮
              </motion.span>
              Browse Games
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05, borderColor: "rgb(168 85 247)" }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-4 rounded-2xl bg-white text-purple-600 font-black text-lg shadow-xl hover:shadow-2xl transition border-2 border-purple-200"
              onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
            >
              How It Works
            </motion.button>
          </motion.div>

          {/* Floating Stats */}
          <motion.div 
            className="flex flex-wrap gap-6 justify-center mt-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
          >
            {[
              { emoji: "🎮", value: "4+", label: "Games" },
              { emoji: "👥", value: "8K+", label: "Players" },
              { emoji: "🏆", value: "Top 50", label: "Leaderboard" },
            ].map((stat, idx) => (
              <motion.div
                key={idx}
                className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-white/80 backdrop-blur-sm shadow-lg border border-purple-100"
                whileHover={{ scale: 1.05, y: -5 }}
                transition={{ type: "spring", stiffness: 400 }}
              >
                <span className="text-3xl">{stat.emoji}</span>
                <div className="text-left">
                  <div className="text-2xl font-black text-purple-600">{stat.value}</div>
                  <div className="text-xs text-gray-600 font-bold">{stat.label}</div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* Games Grid */}
      <section id="games" className="container mx-auto px-6 pb-20">
        <motion.div 
          className="text-center mb-12"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h3 className="text-4xl font-black text-gray-800 mb-4">Choose Your Mission</h3>
          <p className="text-lg text-gray-600">Every game teaches real security habits that stick</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {games.map((game, idx) => (
            <motion.div
              key={game.id}
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true }}
              transition={{ 
                delay: idx * 0.1, 
                duration: 0.5,
                type: "spring",
                stiffness: 100
              }}
            >
              <Link href={`/play/${game.id}`}>
                <motion.div 
                  className="group relative bg-white rounded-3xl p-6 border-2 border-purple-100 shadow-lg overflow-hidden cursor-pointer"
                  whileHover={{ 
                    y: -8, 
                    borderColor: "rgb(216 180 254)",
                    boxShadow: "0 25px 50px -12px rgba(168, 85, 247, 0.25)"
                  }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                  {/* Animated Background Gradient */}
                  <motion.div 
                    className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl bg-gradient-to-br ${game.color}`}
                    initial={{ opacity: 0.2, scale: 1 }}
                    whileHover={{ opacity: 0.3, scale: 1.5 }}
                    transition={{ duration: 0.4 }}
                  />
                  
                  <div className="relative">
                    {/* Icon with rotation on hover */}
                    <motion.div 
                      className="text-6xl mb-4"
                      whileHover={{ scale: 1.2, rotate: [0, -10, 10, 0] }}
                      transition={{ duration: 0.5 }}
                    >
                      {game.icon}
                    </motion.div>

                    {/* Title with gradient on hover */}
                    <h4 className="text-2xl font-black text-gray-800 mb-1 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-purple-600 group-hover:to-pink-600 transition-all duration-300">
                      {game.name}
                    </h4>
                    <p className="text-sm font-bold text-purple-600 mb-3">{game.tagline}</p>
                    
                    {/* Description */}
                    <p className="text-gray-600 text-sm mb-4 leading-relaxed">{game.description}</p>

                    {/* Meta badges */}
                    <motion.div 
                      className="flex flex-wrap gap-2 mb-4"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 + 0.3 }}
                    >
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
                    </motion.div>

                    {/* CTA with arrow animation */}
                    <div className="flex items-center gap-2 text-purple-600 font-bold">
                      <span>Play Now</span>
                      <motion.span
                        className="inline-block"
                        animate={{ x: [0, 5, 0] }}
                        transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                      >
                        →
                      </motion.span>
                    </div>
                  </div>

                  {/* Shine effect on hover */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                    initial={{ x: "-100%" }}
                    whileHover={{ x: "100%" }}
                    transition={{ duration: 0.6 }}
                  />
                </motion.div>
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
