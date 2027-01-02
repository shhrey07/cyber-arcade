"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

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

interface Lesson {
  id: string;
  title: string;
  campaign: string;
  level: number;
  order: number;
  trapIds: string[];
  objectives: string[];
  content: {
    briefing: string;
    keyConcepts: string[];
    redFlags: string[];
    safePatterns: string[];
  };
  quiz: {
    questions: QuizQuestion[];
  };
}

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

interface Profile {
  playerName: string;
  xp: number;
  clearanceLevel: string;
  fieldManualNotes: { lessonId: string; quizScore: number; timestamp: string }[];
  streaks: { current: number; longest: number };
  badges: string[];
}

interface CampaignProgress {
  campaignId: string;
  name: string;
  description: string;
  levels: number;
  completionPercentage: number;
  currentLessonIndex: number;
  completed: boolean;
  lessons: { lessonId: string; completed: boolean; quizScore: number; title: string }[];
}

function CampaignCard({ campaign, onSelect }: { campaign: CampaignProgress; onSelect: () => void }) {
  const completedLessons = campaign.lessons.filter((l) => l.completed).length;
  const totalLessons = campaign.lessons.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="campaign-card"
      onClick={onSelect}
      style={{
        background: COLORS.panel,
        border: `2px solid ${COLORS.panelBorder}`,
        borderRadius: "8px",
        padding: "24px",
        cursor: "pointer",
        transition: "border-color 0.2s, transform 0.2s",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = COLORS.accentGold;
        e.currentTarget.style.transform = "translateY(-2px)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = COLORS.panelBorder;
        e.currentTarget.style.transform = "translateY(0)";
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px" }}>
        <div>
          <div style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "1px", color: COLORS.textMuted, marginBottom: "4px" }}>
            CAMPAIGN
          </div>
          <h3 style={{ fontFamily: "'Arial Narrow', sans-serif", fontSize: "24px", fontWeight: "bold", color: COLORS.text }}>
            {campaign.name}
          </h3>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "1px", color: COLORS.textMuted, marginBottom: "4px" }}>
            COMPLETION
          </div>
          <div style={{ fontSize: "28px", fontWeight: "bold", color: COLORS.accentGold }}>
            {campaign.completionPercentage}%
          </div>
        </div>
      </div>

      <p style={{ color: COLORS.textMuted, fontSize: "14px", marginBottom: "16px", lineHeight: 1.5 }}>
        {campaign.description}
      </p>

      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "16px" }}>
        {campaign.lessons.map((lesson, _index) => (
          <motion.div
            key={lesson.lessonId}
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ delay: _index * 0.05 }}
            style={{
              width: "36px",
              height: "36px",
              border: `2px solid ${lesson.completed ? COLORS.accentGold : COLORS.line}`,
              borderRadius: "4px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "12px",
              fontWeight: "bold",
              color: lesson.completed ? COLORS.accentGold : COLORS.textMuted,
              background: lesson.completed ? `${COLORS.accentGold}22` : "transparent",
              position: "relative",
            }}
            title={lesson.title}
          >
            {lesson.completed ? "✓" : _index + 1}
          </motion.div>
        ))}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "16px", borderTop: `1px solid ${COLORS.line}` }}>
        <span style={{ fontSize: "12px", color: COLORS.textMuted }}>
          {completedLessons}/{totalLessons} Lessons
        </span>
        <span style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "1px", color: COLORS.accent }}>
          SELECT →
        </span>
      </div>
    </motion.div>
  );
}

function LessonView({ lesson, onBack, profile }: { lesson: Lesson; onBack: () => void; profile: Profile }) {
  const [activeTab, setActiveTab] = useState<"briefing" | "quiz" | "quiz-result">("briefing");
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizResult, setQuizResult] = useState<{
    score: number;
    passed: boolean;
    answers: { questionId: string; selectedIndex: number; correct: boolean }[];
    explanation: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const lessonNote = profile.fieldManualNotes.find((n) => n.lessonId === lesson.id);
  const completed = lessonNote && lessonNote.quizScore >= 70;

  const handleQuizSubmit = async () => {
    setSubmitting(true);
    try {
      const answers = Object.entries(quizAnswers).map(([questionId, selectedIndex]) => ({
        questionId,
        selectedIndex,
      }));

      const response = await fetch("/api/education/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId: lesson.id, answers }),
      });

      const data = await response.json();
      if (data.quizResult) {
        setQuizResult({
          score: data.quizResult.score,
          passed: data.quizResult.passed,
          answers: data.quizResult.answers,
          explanation: data.quizResult.answers.map((a: { questionId: string }) => {
            const q = lesson.quiz.questions.find((qq) => qq.id === a.questionId);
            return q ? q.explanation : "";
          }).filter(Boolean).join(" | "),
        });
        setActiveTab("quiz-result");
      }
    } catch (error) {
      console.error("Quiz submission failed:", error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="lesson-view" style={{ animation: "fadeIn 0.3s ease" }}>
      <button
        onClick={onBack}
        style={{
          background: "none",
          border: "none",
          color: COLORS.textMuted,
          fontSize: "12px",
          textTransform: "uppercase",
          letterSpacing: "1px",
          cursor: "pointer",
          marginBottom: "24px",
          padding: "8px 0",
          display: "flex",
          alignItems: "center",
          gap: "8px",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.color = COLORS.accent)}
        onMouseLeave={(e) => (e.currentTarget.style.color = COLORS.textMuted)}
      >
        ← BACK TO CAMPAIGN
      </button>

      <div style={{ display: "flex", gap: "8px", marginBottom: "24px", borderBottom: `1px solid ${COLORS.line}`, paddingBottom: "16px" }}>
        {(["briefing", "quiz"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              background: "none",
              border: "none",
              padding: "8px 16px",
              fontSize: "12px",
              textTransform: "uppercase",
              letterSpacing: "1px",
              color: activeTab === tab ? COLORS.accentGold : COLORS.textMuted,
              cursor: "pointer",
              borderBottom: `2px solid ${activeTab === tab ? COLORS.accentGold : "transparent"}`,
              marginBottom: "-1px",
              transition: "color 0.2s",
            }}
          >
            {tab.toUpperCase()}
          </button>
        ))}
        {completed && (
          <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "8px", color: COLORS.accentGold, fontSize: "12px" }}>
            <span>✓</span> COMPLETED — {lessonNote?.quizScore}%
          </span>
        )}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === "briefing" && (
          <motion.div key="briefing" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.panelBorder}`, borderRadius: "8px", padding: "24px" }}>
              <h3 style={{ fontFamily: "'Arial Narrow', sans-serif", fontSize: "28px", fontWeight: "bold", marginBottom: "16px", color: COLORS.text }}>
                {lesson.title}
              </h3>

              <div style={{ marginBottom: "24px" }}>
                <div style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "1px", color: COLORS.textMuted, marginBottom: "8px" }}>
                  BRIEFING
                </div>
                <p style={{ color: COLORS.text, lineHeight: 1.6, fontSize: "15px" }}>{lesson.content.briefing}</p>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: "16px" }}>
                <div>
                  <div style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "1px", color: COLORS.accent, marginBottom: "8px" }}>
                    OBJECTIVES
                  </div>
                  <ul style={{ listStyle: "none", padding: 0 }}>
                    {lesson.objectives.map((obj, i) => (
                      <li key={i} style={{ marginBottom: "8px", paddingLeft: "20px", position: "relative", color: COLORS.text, fontSize: "14px", lineHeight: 1.5 }}>
                        <span style={{ position: "absolute", left: 0, color: COLORS.accentGold }}>▸</span>
                        {obj}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <div style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "1px", color: COLORS.accent, marginBottom: "8px" }}>
                    KEY CONCEPTS
                  </div>
                  <ul style={{ listStyle: "none", padding: 0 }}>
                    {lesson.content.keyConcepts.map((concept, i) => (
                      <li key={i} style={{ marginBottom: "8px", paddingLeft: "20px", position: "relative", color: COLORS.text, fontSize: "14px", lineHeight: 1.5 }}>
                        <span style={{ position: "absolute", left: 0, color: COLORS.accentGold }}>▸</span>
                        {concept}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: "16px", marginTop: "16px" }}>
                <div style={{ background: `${COLORS.accent}11`, border: `1px solid ${COLORS.accent}44`, borderRadius: "4px", padding: "16px" }}>
                  <div style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "1px", color: COLORS.accent, marginBottom: "8px" }}>
                    RED FLAGS (TRAP INDICATORS)
                  </div>
                  <ul style={{ listStyle: "none", padding: 0 }}>
                    {lesson.content.redFlags.map((flag, i) => (
                      <li key={i} style={{ marginBottom: "6px", paddingLeft: "20px", position: "relative", color: COLORS.text, fontSize: "13px", lineHeight: 1.4 }}>
                        <span style={{ position: "absolute", left: 0, color: COLORS.accent }}>⚠</span>
                        {flag}
                      </li>
                    ))}
                  </ul>
                </div>

                <div style={{ background: `${COLORS.green}11`, border: `1px solid ${COLORS.green}44`, borderRadius: "4px", padding: "16px" }}>
                  <div style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "1px", color: COLORS.green, marginBottom: "8px" }}>
                    SAFE PATTERNS
                  </div>
                  <ul style={{ listStyle: "none", padding: 0 }}>
                    {lesson.content.safePatterns.map((pattern, i) => (
                      <li key={i} style={{ marginBottom: "6px", paddingLeft: "20px", position: "relative", color: COLORS.text, fontSize: "13px", lineHeight: 1.4 }}>
                        <span style={{ position: "absolute", left: 0, color: COLORS.green }}>✓</span>
                        {pattern}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === "quiz" && (
          <motion.div key="quiz" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.panelBorder}`, borderRadius: "8px", padding: "24px" }}>
              <h3 style={{ fontFamily: "'Arial Narrow', sans-serif", fontSize: "28px", fontWeight: "bold", marginBottom: "8px", color: COLORS.text }}>
                {lesson.title} — QUIZ
              </h3>
              <p style={{ color: COLORS.textMuted, marginBottom: "24px" }}>
                {lesson.quiz.questions.length} questions. Score 70%+ to pass and earn XP.
              </p>

              {lesson.quiz.questions.map((question, qIndex) => (
                <div key={question.id} style={{ marginBottom: "24px", paddingBottom: "24px", borderBottom: qIndex < lesson.quiz.questions.length - 1 ? `1px solid ${COLORS.line}` : "none" }}>
                  <div style={{ fontSize: "14px", fontWeight: "500", color: COLORS.text, marginBottom: "16px", lineHeight: 1.5 }}>
                    {qIndex + 1}. {question.question}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {question.options.map((option, oIndex) => (
                      <button
                        key={oIndex}
                        onClick={() => setQuizAnswers((prev) => ({ ...prev, [question.id]: oIndex }))}
                        style={{
                          textAlign: "left",
                          padding: "12px 16px",
                          background: quizAnswers[question.id] === oIndex ? `${COLORS.accentGold}33` : COLORS.bg,
                          border: `2px solid ${quizAnswers[question.id] === oIndex ? COLORS.accentGold : COLORS.line}`,
                          borderRadius: "4px",
                          color: COLORS.text,
                          fontSize: "13px",
                          cursor: "pointer",
                          transition: "all 0.2s",
                        }}
                        onMouseEnter={(e) => {
                          if (quizAnswers[question.id] !== oIndex) {
                            e.currentTarget.style.borderColor = COLORS.accent;
                            e.currentTarget.style.background = `${COLORS.accent}11`;
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (quizAnswers[question.id] !== oIndex) {
                            e.currentTarget.style.borderColor = COLORS.line;
                            e.currentTarget.style.background = COLORS.bg;
                          }
                        }}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "8px" }}>
                <button
                  onClick={handleQuizSubmit}
                  disabled={Object.keys(quizAnswers).length < lesson.quiz.questions.length || submitting}
                  style={{
                    padding: "12px 32px",
                    background: Object.keys(quizAnswers).length < lesson.quiz.questions.length || submitting ? COLORS.line : COLORS.accentGold,
                    border: "none",
                    borderRadius: "4px",
                    color: COLORS.text,
                    fontSize: "13px",
                    fontWeight: "bold",
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                    cursor: Object.keys(quizAnswers).length < lesson.quiz.questions.length || submitting ? "not-allowed" : "pointer",
                  }}
                >
                  {submitting ? "SUBMITTING..." : "SUBMIT ANSWERS"}
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === "quiz-result" && quizResult && (
          <motion.div key="quiz-result" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <div style={{ background: COLORS.panel, border: `2px solid ${quizResult.passed ? COLORS.accentGold : COLORS.accent}`, borderRadius: "8px", padding: "24px" }}>
              <div style={{ textAlign: "center", marginBottom: "24px" }}>
                <div style={{ fontSize: "48px", fontWeight: "bold", color: quizResult.passed ? COLORS.accentGold : COLORS.accent }}>
                  {quizResult.passed ? "MISSION PASSED" : "MISSION FAILED"}
                </div>
                <div style={{ fontSize: "32px", fontWeight: "bold", color: COLORS.text, marginTop: "8px" }}>
                  {quizResult.score}%
                </div>
                <div style={{ fontSize: "14px", color: COLORS.textMuted, marginTop: "8px" }}>
                  {quizResult.passed ? `+${Math.round(quizResult.score * 10) + 50} XP earned` : "Score 70%+ to pass. Review the briefing and try again."}
                </div>
              </div>

              <div style={{ marginBottom: "24px", padding: "16px", background: COLORS.bg, borderRadius: "4px", border: `1px solid ${COLORS.line}` }}>
                <div style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "1px", color: COLORS.textMuted, marginBottom: "12px" }}>
                  EXPLANATION
                </div>
                <p style={{ color: COLORS.text, lineHeight: 1.6 }}>{quizResult.explanation}</p>
              </div>

              <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
                {!quizResult.passed && (
                  <button
                    onClick={() => {
                      setActiveTab("quiz");
                      setQuizAnswers({});
                      setQuizResult(null);
                    }}
                    style={{
                      padding: "12px 32px",
                      background: COLORS.accent,
                      border: "none",
                      borderRadius: "4px",
                      color: "#fff3e8",
                      fontSize: "13px",
                      fontWeight: "bold",
                      textTransform: "uppercase",
                      letterSpacing: "1px",
                      cursor: "pointer",
                    }}
                  >
                    RETRY QUIZ
                  </button>
                )}
                <button
                  onClick={() => {
                    setActiveTab("briefing");
                    setQuizResult(null);
                  }}
                  style={{
                    padding: "12px 32px",
                    background: "transparent",
                    border: `1px solid ${COLORS.line}`,
                    borderRadius: "4px",
                    color: COLORS.text,
                    fontSize: "13px",
                    fontWeight: "bold",
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                    cursor: "pointer",
                  }}
                >
                  REVIEW BRIEFING
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function FieldManualPage() {
  const [campaigns, setCampaigns] = useState<CampaignProgress[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [selectedCampaign, setSelectedCampaign] = useState<CampaignProgress | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [failure,setFailure] = useState("");

  const fetchProgress = useCallback(async () => {
    try {
      setFailure("");
      const response = await fetch("/api/education/progress", {signal:AbortSignal.timeout(10000)});
      if (!response.ok) throw new Error();
      const data = await response.json();
      setProfile(data.profile);
      setCampaigns(data.campaignProgress);
    } catch {
      setFailure("The manual could not load. Check the server and try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchLesson = useCallback(async (lessonId: string) => {
    try {
      setFailure("");
      const response = await fetch(`/api/education?lesson=${lessonId}`, {signal:AbortSignal.timeout(10000)});
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (data.lesson) {
        setSelectedLesson(data.lesson);
      }
    } catch {
      setFailure("Could not load this lesson. Select a lesson to try again.");
    }
  }, []);

  useEffect(() => {
    fetchProgress();
  }, [fetchProgress]);

  const handleCampaignSelect = (campaign: CampaignProgress) => {
    setSelectedCampaign(campaign);
  };

  const handleLessonSelect = (lessonId: string) => {
    fetchLesson(lessonId);
  };

  const handleBackToCampaigns = () => {
    setSelectedCampaign(null);
    setSelectedLesson(null);
  };

  const handleBackToLessons = () => {
    setSelectedLesson(null);
  };

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: COLORS.bg, display: "flex", alignItems: "center", justifyContent: "center", color: COLORS.text }}>
        <div style={{ fontSize: "14px", color: COLORS.textMuted }}>LOADING FIELD MANUAL...</div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: COLORS.bg, color: COLORS.text, padding: "40px 20px" }}>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <Link href="/" style={{display:"inline-block",marginBottom:24}}>← Game library</Link>
        {failure && <p role="alert">{failure} <button onClick={fetchProgress}>Retry</button></p>}
        <header style={{ marginBottom: "40px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px", marginBottom: "24px" }}>
            <div>
              <div style={{ width: "60px", height: "60px", background: COLORS.text, borderRadius: "16px", overflow: "hidden", marginBottom: "12px", boxShadow: "0 4px 0 #ff4e77" }}>
{/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/icons/cyber-arcade-mark.svg" alt="Cyber Arcade" style={{ width: "100%", height: "100%" }} />
              </div>
              <h1 style={{ fontFamily: "'Arial Narrow', sans-serif", fontSize: "42px", fontWeight: "bold", letterSpacing: "1px", marginBottom: "4px" }}>
                FIELD MANUAL
              </h1>
              <p style={{ color: COLORS.textMuted, fontSize: "14px" }}>
                NORTHSTAR SECURITY PROGRAM — OPERATIVE TRAINING
              </p>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "1px", color: COLORS.textMuted, marginBottom: "4px" }}>
                OPERATIVE
              </div>
              <div style={{ fontSize: "24px", fontWeight: "bold", color: COLORS.accentGold, fontFamily: "'Arial Narrow', sans-serif" }}>
                {profile?.playerName?.toUpperCase() ?? "AGENT"}
              </div>
              <div style={{ fontSize: "12px", color: COLORS.accentGold, marginTop: "4px" }}>
                {profile?.clearanceLevel?.replace("_", " ") ?? "ANALYST"}
              </div>
            </div>
          </div>

          {/* Stats bar */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "16px", background: COLORS.panel, border: `1px solid ${COLORS.panelBorder}`, borderRadius: "8px", padding: "20px" }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: "28px", fontWeight: "bold", color: COLORS.accentGold }}>{profile?.xp?.toLocaleString() ?? 0}</div>
              <div style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "1px", color: COLORS.textMuted }}>XP</div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: "28px", fontWeight: "bold", color: COLORS.accentGold }}>{profile?.streaks?.current ?? 0}</div>
              <div style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "1px", color: COLORS.textMuted }}>DAY STREAK</div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: "28px", fontWeight: "bold", color: COLORS.accentGold }}>{profile?.fieldManualNotes?.filter((n: { quizScore: number }) => n.quizScore >= 70).length ?? 0}</div>
              <div style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "1px", color: COLORS.textMuted }}>LESSONS PASSED</div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: "28px", fontWeight: "bold", color: COLORS.accentGold }}>{profile?.badges?.length ?? 0}</div>
              <div style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "1px", color: COLORS.textMuted }}>BADGES</div>
            </div>
          </div>
        </header>

        {/* Campaigns or Lesson View */}
        {!selectedCampaign && !selectedLesson && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
              <h2 style={{ fontFamily: "'Arial Narrow', sans-serif", fontSize: "24px", fontWeight: "bold", letterSpacing: "1px" }}>
                CAMPAIGNS
              </h2>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 350px), 1fr))", gap: "24px" }}>
              {campaigns.map((campaign) => (
                <CampaignCard key={campaign.campaignId} campaign={campaign} onSelect={() => handleCampaignSelect(campaign)} />
              ))}
            </div>
          </div>
        )}

        {selectedCampaign && !selectedLesson && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
              <button
                onClick={handleBackToCampaigns}
                style={{
                  background: "none",
                  border: "none",
                  color: COLORS.textMuted,
                  fontSize: "12px",
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                  cursor: "pointer",
                  padding: "8px 0",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = COLORS.accent)}
                onMouseLeave={(e) => (e.currentTarget.style.color = COLORS.textMuted)}
              >
                ← ALL CAMPAIGNS
              </button>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "1px", color: COLORS.textMuted, marginBottom: "4px" }}>
                  {selectedCampaign.name}
                </div>
                <div style={{ fontSize: "28px", fontWeight: "bold", color: COLORS.accentGold }}>
                  {selectedCampaign.completionPercentage}%
                </div>
              </div>
            </div>

            <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.panelBorder}`, borderRadius: "8px", padding: "24px", marginBottom: "24px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: "16px" }}>
                {selectedCampaign.lessons.map((lesson, index) => (
                  <button
                    key={lesson.lessonId}
                    onClick={() => handleLessonSelect(lesson.lessonId)}
                    disabled={index > selectedCampaign.currentLessonIndex && !lesson.completed}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "16px",
                      padding: "16px",
                      background: lesson.completed ? `${COLORS.accentGold}11` : COLORS.bg,
                      border: `1px solid ${lesson.completed ? COLORS.accentGold : index > selectedCampaign.currentLessonIndex ? COLORS.line : COLORS.panelBorder}`,
                      borderRadius: "4px",
                      cursor: index > selectedCampaign.currentLessonIndex && !lesson.completed ? "not-allowed" : "pointer",
                      transition: "all 0.2s",
                      textAlign: "left",
                      width: "100%",
                      opacity: index > selectedCampaign.currentLessonIndex && !lesson.completed ? 0.5 : 1,
                    }}
                    onMouseEnter={(e) => {
                      if (!(index > selectedCampaign.currentLessonIndex && !lesson.completed)) {
                        e.currentTarget.style.borderColor = COLORS.accentGold;
                        e.currentTarget.style.transform = "translateX(4px)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = lesson.completed ? COLORS.accentGold : COLORS.panelBorder;
                      e.currentTarget.style.transform = "translateX(0)";
                    }}
                  >
                    <div style={{
                      width: "40px",
                      height: "40px",
                      border: `2px solid ${lesson.completed ? COLORS.accentGold : COLORS.line}`,
                      borderRadius: "4px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "14px",
                      fontWeight: "bold",
                      color: lesson.completed ? COLORS.accentGold : COLORS.textMuted,
                      background: lesson.completed ? `${COLORS.accentGold}22` : "transparent",
                    }}>
                      {lesson.completed ? "✓" : index + 1}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: "14px", fontWeight: "500", color: COLORS.text }}>{lesson.title}</div>
                      <div style={{ fontSize: "12px", color: COLORS.textMuted }}>
                        {lesson.completed ? `PASSED — ${lesson.quizScore}%` : index === selectedCampaign.currentLessonIndex ? "AVAILABLE" : "LOCKED"}
                      </div>
                    </div>
                    <span style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "1px", color: COLORS.accent }}>
                      SELECT →
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.panelBorder}`, borderRadius: "8px", padding: "24px" }}>
              <div style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "1px", color: COLORS.textMuted, marginBottom: "16px" }}>
                CAMPAIGN INTEL
              </div>
              <p style={{ color: COLORS.text, lineHeight: 1.6, marginBottom: "16px" }}>{selectedCampaign.description}</p>
              <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
                <div style={{ padding: "8px 16px", background: `${COLORS.accentGold}22`, border: `1px solid ${COLORS.accentGold}44`, borderRadius: "4px", fontSize: "12px", color: COLORS.accentGold }}>
                  {selectedCampaign.levels} LEVELS
                </div>
                <div style={{ padding: "8px 16px", background: `${COLORS.accent}22`, border: `1px solid ${COLORS.accent}44`, borderRadius: "4px", fontSize: "12px", color: COLORS.accent }}>
                  {selectedCampaign.lessons.length} MISSIONS
                </div>
                <div style={{ padding: "8px 16px", background: `${COLORS.green}22`, border: `1px solid ${COLORS.green}44`, borderRadius: "4px", fontSize: "12px", color: COLORS.green }}>
                  {selectedCampaign.lessons.filter((l) => l.completed).length} COMPLETED
                </div>
              </div>
            </div>
          </div>
        )}

        {selectedLesson && (
          <LessonView
            lesson={selectedLesson}
            onBack={handleBackToLessons}
            profile={profile!}
          />
        )}
      </div>
    </div>
  );
}