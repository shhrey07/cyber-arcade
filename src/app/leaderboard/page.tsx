"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { loadPuterScript } from "@/lib/puter/puter";
import Link from "next/link";

interface LeaderboardEntry {
  username: string;
  score: number;
  time?: number;
  accuracy?: number;
  timestamp: number;
}

const GAMES = [
  { id: "security-sweep", name: "Security Sweep", icon: "🏢" },
  { id: "phish-hunter", name: "Phish Hunter", icon: "🎣" },
  { id: "password-fortress", name: "Password Fortress", icon: "🔐" }
];

export default function LeaderboardPage() {
  const [selectedGame, setSelectedGame] = useState("security-sweep");
  const [leaderboards, setLeaderboards] = useState<Record<string, LeaderboardEntry[]>>({});
  const [loading, setLoading] = useState(true);
  const [userHighlights, setUserHighlights] = useState<Record<string, number>>({});

  const loadLeaderboards = async () => {
    setLoading(true);
    try {
      if (typeof window !== "undefined" && (window as unknown as { puter?: { auth: { getUser: () => Promise<{ username: string } | null> }; kv: { get: (k: string) => Promise<unknown> } } }).puter) {
        const boards: Record<string, LeaderboardEntry[]> = {};
        const highlights: Record<string, number> = {};

        // Try to get current user
        let currentUsername = null;
        try {
          const puter = (window as unknown as { puter?: { auth: { getUser: () => Promise<{ username: string } | null> }; kv: { get: (k: string) => Promise<unknown> } } }).puter;
          if (puter) {
            const user = await puter.auth.getUser();
            currentUsername = user?.username;
          }
        } catch {
          // Not signed in
        }

        // Load each game's leaderboard
        for (const game of GAMES) {
          try {
            const puter = (window as unknown as { puter?: { auth: { getUser: () => Promise<{ username: string } | null> }; kv: { get: (k: string) => Promise<unknown> } } }).puter;
            if (!puter) continue;
            const data = await puter.kv.get(`${game.id}-leaderboard`);
            const entries = (Array.isArray(data) ? data : []) as LeaderboardEntry[];
            boards[game.id] = entries;

            // Find user's rank
            if (currentUsername) {
              const userEntry = boards[game.id].findIndex(e => e.username === currentUsername);
              if (userEntry !== -1) {
                highlights[game.id] = userEntry + 1;
              }
            }
          } catch (error) {
            console.error(`Failed to load ${game.id} leaderboard:`, error);
            boards[game.id] = [];
          }
        }

        setLeaderboards(boards);
        setUserHighlights(highlights);
      }
    } catch (error) {
      console.error("Failed to load leaderboards:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadPuterScript().then(() => loadLeaderboards());
  }, []);

  const currentLeaderboard = leaderboards[selectedGame] || [];
  const topEntries = currentLeaderboard.slice(0, 50);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-lg border-b border-purple-100 sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center transform -rotate-6">
                <span className="text-2xl">🛡️</span>
              </div>
              <div>
                <h1 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
                  CYBER ARCADE
                </h1>
              </div>
            </Link>

            <Link
              href="/"
              className="px-4 py-2 rounded-xl bg-gray-200 hover:bg-gray-300 font-bold text-sm transition"
            >
              ← Back to Games
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="container mx-auto px-6 pt-16 pb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-3xl mx-auto"
        >
          <div className="text-7xl mb-4">🏆</div>
          <h2 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-orange-600 mb-4">
            Top 50 Leaderboards
          </h2>
          <p className="text-lg text-gray-600">
            The best scores from players around the world
          </p>
        </motion.div>
      </section>

      {/* Game Selector */}
      <section className="container mx-auto px-6 pb-8">
        <div className="flex flex-wrap justify-center gap-3">
          {GAMES.map((game) => (
            <button
              key={game.id}
              onClick={() => setSelectedGame(game.id)}
              className={`px-6 py-3 rounded-xl font-bold text-sm transition ${
                selectedGame === game.id
                  ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                  : "bg-white text-gray-700 hover:bg-gray-50 border-2 border-purple-100"
              }`}
            >
              <span className="mr-2">{game.icon}</span>
              {game.name}
            </button>
          ))}
        </div>
      </section>

      {/* Leaderboard Table */}
      <section className="container mx-auto px-6 pb-20">
        <div className="max-w-4xl mx-auto">
          {loading ? (
            <div className="bg-white rounded-3xl p-12 text-center shadow-xl border border-purple-100">
              <div className="text-5xl mb-4">⏳</div>
              <p className="text-gray-600 font-bold">Loading leaderboards...</p>
            </div>
          ) : topEntries.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center shadow-xl border border-purple-100">
              <div className="text-7xl mb-4">🎮</div>
              <h3 className="text-2xl font-black text-gray-800 mb-2">No Scores Yet!</h3>
              <p className="text-gray-600 mb-6">
                Be the first to claim a spot on this leaderboard
              </p>
              <Link
                href={`/play/${selectedGame}`}
                className="inline-block px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold hover:shadow-xl transition"
              >
                Play Now
              </Link>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-3xl shadow-xl border border-purple-100 overflow-hidden"
            >
              {/* Table Header */}
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-6">
                <div className="grid grid-cols-12 gap-4 font-bold text-sm">
                  <div className="col-span-1">RANK</div>
                  <div className="col-span-5">PLAYER</div>
                  <div className="col-span-2 text-right">SCORE</div>
                  <div className="col-span-2 text-right">TIME</div>
                  <div className="col-span-2 text-right">DATE</div>
                </div>
              </div>

              {/* Table Body */}
              <div>
                {topEntries.map((entry, index) => {
                  const rank = index + 1;
                  const isUserEntry = userHighlights[selectedGame] === rank;
                  
                  return (
                    <motion.div
                      key={`${entry.username}-${entry.timestamp}`}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.02 }}
                      className={`grid grid-cols-12 gap-4 p-4 items-center border-b border-gray-100 hover:bg-purple-50 transition ${
                        isUserEntry ? "bg-amber-50" : ""
                      }`}
                    >
                      {/* Rank */}
                      <div className="col-span-1">
                        <div className={`font-black text-lg ${
                          rank === 1 ? "text-yellow-500 text-2xl" :
                          rank === 2 ? "text-gray-400 text-xl" :
                          rank === 3 ? "text-orange-600 text-xl" :
                          "text-gray-600"
                        }`}>
                          {rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : rank}
                        </div>
                      </div>

                      {/* Player */}
                      <div className="col-span-5">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white text-xs font-bold">
                            {entry.username.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-bold text-gray-800">
                            {entry.username}
                            {isUserEntry && <span className="ml-2 text-xs text-amber-600">(You)</span>}
                          </span>
                        </div>
                      </div>

                      {/* Score */}
                      <div className="col-span-2 text-right">
                        <span className="font-black text-purple-600 text-lg">
                          {entry.score.toLocaleString()}
                        </span>
                      </div>

                      {/* Time */}
                      <div className="col-span-2 text-right">
                        <span className="text-gray-600 font-mono text-sm">
                          {entry.time ? formatTime(entry.time) : "—"}
                        </span>
                      </div>

                      {/* Date */}
                      <div className="col-span-2 text-right">
                        <span className="text-gray-500 text-xs">
                          {formatDate(entry.timestamp)}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Footer */}
              {userHighlights[selectedGame] && userHighlights[selectedGame] > 50 && (
                <div className="bg-gradient-to-r from-amber-100 to-orange-100 p-4 text-center border-t border-amber-200">
                  <p className="text-sm font-bold text-gray-700">
                    Your rank: #{userHighlights[selectedGame]} (not in top 50)
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </section>
    </div>
  );
}
