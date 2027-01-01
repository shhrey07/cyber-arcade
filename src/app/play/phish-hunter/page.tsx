"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";

interface Email {
  id: number;
  from: string;
  subject: string;
  preview: string;
  fullBody: string;
  isPhishing: boolean;
  redFlags: string[];
  points: number;
  category: "urgent" | "reward" | "authority" | "personal" | "legitimate";
}

const EMAILS: Email[] = [
  {
    id: 1,
    from: "IT-Support@companyhelp.net",
    subject: "URGENT: Password Reset Required",
    preview: "Your password will expire in 24 hours. Click here to reset immediately...",
    fullBody: "Dear User,\n\nYour password will expire in 24 hours. You must reset it immediately to avoid account suspension.\n\nClick here: http://password-reset-now.tk/verify\n\nIT Support Team",
    isPhishing: true,
    redFlags: ["Wrong domain", "Urgency pressure", "Suspicious link", "Generic greeting"],
    points: 25,
    category: "urgent"
  },
  {
    id: 2,
    from: "payroll@yourcompany.com",
    subject: "December Payroll Schedule",
    preview: "Your December payroll will be processed on the 30th. Please review attached...",
    fullBody: "Hi Team,\n\nYour December payroll will be processed on December 30th. Direct deposits should arrive by January 2nd.\n\nPlease review the attached schedule and contact HR with any questions.\n\nBest,\nPayroll Department",
    isPhishing: false,
    redFlags: [],
    points: 15,
    category: "legitimate"
  },
  {
    id: 3,
    from: "ceo@company-internal.com",
    subject: "RE: Urgent Wire Transfer Needed",
    preview: "I'm in a meeting and need you to process a wire transfer immediately...",
    fullBody: "Hi,\n\nI'm stuck in a board meeting and need you to wire $50,000 to our vendor ASAP. I'll send you the account details. Please do this quietly - don't tell anyone, it's confidential.\n\nThanks,\nCEO",
    isPhishing: true,
    redFlags: ["Wrong domain", "Urgency", "Unusual request", "Secrecy", "Authority impersonation"],
    points: 40,
    category: "authority"
  },
  {
    id: 4,
    from: "security@microsoft-accounts.com",
    subject: "Security Alert: Suspicious Activity",
    preview: "We detected unusual activity on your account from Nigeria...",
    fullBody: "Microsoft Security Alert\n\nWe detected suspicious login attempts from Nigeria. Click here to secure your account now:\n\nhttp://microsoft-secure-login.tk\n\nMicrosoft Security Team",
    isPhishing: true,
    redFlags: ["Wrong domain", "Generic greeting", "Fear tactic", "Suspicious link"],
    points: 30,
    category: "urgent"
  },
  {
    id: 5,
    from: "hr@yourcompany.com",
    subject: "Employee Benefits Update",
    preview: "Updated healthcare benefits information for 2024...",
    fullBody: "Dear Employees,\n\nWe've updated our healthcare benefits for 2024. Please log into the HR portal to review your options before the enrollment deadline of January 15th.\n\nHR Team",
    isPhishing: false,
    redFlags: [],
    points: 15,
    category: "legitimate"
  },
  {
    id: 6,
    from: "prizes@winner-notification.com",
    subject: "🎉 You've Won $10,000!",
    preview: "Congratulations! You've been selected as our grand prize winner...",
    fullBody: "CONGRATULATIONS!!!\n\nYou've won our $10,000 grand prize! To claim your winnings, send us your:\n- Full name\n- Social Security Number\n- Bank account details\n\nClaim within 24 hours or prize expires!\n\nWinner Services",
    isPhishing: true,
    redFlags: ["Too good to be true", "Requests sensitive info", "Urgency", "Unsolicited", "Suspicious sender"],
    points: 35,
    category: "reward"
  },
  {
    id: 7,
    from: "support@dropbox.com",
    subject: "File Share from Sarah Johnson",
    preview: "Sarah Johnson shared 'Q4 Budget.xlsx' with you...",
    fullBody: "Hi,\n\nSarah Johnson shared a file with you on Dropbox:\n\nQ4 Budget.xlsx (2.4 MB)\n\nView file: https://www.dropbox.com/s/abc123xyz\n\nDropbox Team",
    isPhishing: false,
    redFlags: [],
    points: 20,
    category: "legitimate"
  },
  {
    id: 8,
    from: "noreply@amazon-security.com",
    subject: "Your Amazon order has been cancelled",
    preview: "Order #123-4567890 has been cancelled. Click here to reactivate...",
    fullBody: "Amazon Security Notice\n\nYour order for iPhone 15 Pro ($1,299) has been cancelled due to suspicious activity.\n\nClick here to verify and reactivate: http://amazon-order-verify.tk\n\nAmazon Customer Service",
    isPhishing: true,
    redFlags: ["Wrong domain", "Fear/urgency", "Suspicious link", "Order you didn't place"],
    points: 30,
    category: "urgent"
  },
  {
    id: 9,
    from: "john.smith@yourcompany.com",
    subject: "Quick Question",
    preview: "Hey, can you help me with the client presentation for tomorrow?",
    fullBody: "Hey,\n\nCan you review the slides for the Johnson & Co. presentation tomorrow? I made some last-minute changes.\n\nAttached: Presentation_Final_v3.pptx\n\nThanks!\nJohn",
    isPhishing: false,
    redFlags: [],
    points: 15,
    category: "legitimate"
  },
  {
    id: 10,
    from: "billing@netflix-payments.com",
    subject: "Payment Failed - Update Required",
    preview: "Your Netflix subscription payment failed. Update payment method now...",
    fullBody: "Netflix Billing\n\nYour payment method failed. Update your credit card within 24 hours to avoid service interruption.\n\nUpdate payment: http://netflix-billing-update.tk\n\nNetflix Team",
    isPhishing: true,
    redFlags: ["Wrong domain", "Urgency", "Suspicious link", "Payment scare"],
    points: 25,
    category: "urgent"
  },
  {
    id: 11,
    from: "invitations@linkedin.com",
    subject: "Michael Chen wants to connect",
    preview: "Michael Chen would like to add you to their professional network...",
    fullBody: "Hi there,\n\nMichael Chen (Senior Developer at Tech Corp) wants to connect with you on LinkedIn.\n\nView profile: https://www.linkedin.com/in/michael-chen-abc\n\nLinkedIn Team",
    isPhishing: false,
    redFlags: [],
    points: 15,
    category: "legitimate"
  },
  {
    id: 12,
    from: "tax-refund@irs-gov.com",
    subject: "IRS Tax Refund Notification",
    preview: "You're eligible for a $2,847 tax refund. Claim it now...",
    fullBody: "Internal Revenue Service\n\nYou are eligible for a tax refund of $2,847.32.\n\nClaim your refund by providing:\n- SSN\n- Date of birth\n- Bank routing number\n\nClaim here: http://irs-refund-claim.tk\n\nIRS Department",
    isPhishing: true,
    redFlags: ["Wrong domain", "Requests SSN", "Unsolicited refund", "Suspicious link", "IRS doesn't email"],
    points: 45,
    category: "authority"
  },
  {
    id: 13,
    from: "events@eventbrite.com",
    subject: "Your ticket for Tech Summit 2024",
    preview: "Your ticket confirmation for Tech Summit 2024 on March 15th...",
    fullBody: "Hi,\n\nYour ticket for Tech Summit 2024 is confirmed!\n\nEvent: Tech Summit 2024\nDate: March 15, 2024\nLocation: Convention Center\n\nDownload ticket: https://www.eventbrite.com/e/tech-summit\n\nEventbrite",
    isPhishing: false,
    redFlags: [],
    points: 15,
    category: "legitimate"
  },
  {
    id: 14,
    from: "support@apple-icloud.com",
    subject: "iCloud Storage Full",
    preview: "Your iCloud storage is full. Upgrade now to avoid data loss...",
    fullBody: "Apple iCloud\n\nYour iCloud storage is 100% full. Upgrade now or your photos and files will be deleted in 48 hours.\n\nUpgrade: http://icloud-storage-upgrade.tk\n\nApple Support",
    isPhishing: true,
    redFlags: ["Wrong domain", "Fear tactic", "Urgency", "Suspicious link", "Deletion threat"],
    points: 30,
    category: "urgent"
  },
  {
    id: 15,
    from: "security@yourcompany.com",
    subject: "Mandatory Security Training Reminder",
    preview: "Complete your annual security training by Friday...",
    fullBody: "Hi Team,\n\nThis is a reminder to complete your annual cybersecurity awareness training by Friday, December 22nd.\n\nLogin to the training portal: https://training.yourcompany.com\n\nThank you,\nSecurity Team",
    isPhishing: false,
    redFlags: [],
    points: 20,
    category: "legitimate"
  }
];

export default function PhishHunterGame() {
  const router = useRouter();
  const [gameState, setGameState] = useState<"intro" | "playing" | "complete">("intro");
  const [currentEmailIndex, setCurrentEmailIndex] = useState(0);
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [score, setScore] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState<{ show: boolean; correct: boolean; message: string }>({
    show: false,
    correct: false,
    message: ""
  });

  const handleEmailClick = (email: Email) => {
    setSelectedEmail(email);
  };

  const handleDecision = (isPhishing: boolean) => {
    if (!selectedEmail) return;

    const correct = isPhishing === selectedEmail.isPhishing;
    
    if (correct) {
      const multiplier = Math.floor(streak / 3) * 0.5 + 1;
      const points = Math.round(selectedEmail.points * multiplier);
      setScore(s => s + points);
      setCorrectAnswers(c => c + 1);
      setStreak(s => s + 1);
      setFeedback({
        show: true,
        correct: true,
        message: isPhishing 
          ? `🎯 Correct! This was phishing. +${points} points` 
          : `✅ Correct! This was legitimate. +${points} points`
      });
    } else {
      setStreak(0);
      setFeedback({
        show: true,
        correct: false,
        message: isPhishing
          ? "❌ Wrong! This was actually legitimate."
          : `❌ Wrong! This was phishing. Red flags: ${selectedEmail.redFlags.join(", ")}`
      });
    }

    setTimeout(() => {
      setFeedback({ show: false, correct: false, message: "" });
      setSelectedEmail(null);
      
      if (currentEmailIndex < EMAILS.length - 1) {
        setCurrentEmailIndex(i => i + 1);
      } else {
        setGameState("complete");
      }
    }, 2500);
  };

  if (gameState === "intro") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-rose-50 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl w-full bg-white rounded-3xl p-8 shadow-2xl border-2 border-pink-200"
        >
          <div className="text-center mb-8">
            <div className="text-8xl mb-4">🎣</div>
            <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-600 to-rose-600 mb-3">
              Phish Hunter
            </h1>
            <p className="text-xl text-gray-600">Catch the scammers. Save the company.</p>
          </div>

          <div className="space-y-4 mb-8">
            <div className="flex gap-4 p-4 bg-pink-50 rounded-2xl">
              <span className="text-4xl">📧</span>
              <div>
                <h3 className="font-black text-gray-800 mb-1">Your Inbox</h3>
                <p className="text-gray-600 text-sm">15 emails just arrived. Some are legit, some are traps.</p>
              </div>
            </div>

            <div className="flex gap-4 p-4 bg-rose-50 rounded-2xl">
              <span className="text-4xl">🚨</span>
              <div>
                <h3 className="font-black text-gray-800 mb-1">Spot the Phish</h3>
                <p className="text-gray-600 text-sm">Look for: wrong domains, urgency, suspicious links, requests for sensitive data</p>
              </div>
            </div>

            <div className="flex gap-4 p-4 bg-purple-50 rounded-2xl">
              <span className="text-4xl">⚡</span>
              <div>
                <h3 className="font-black text-gray-800 mb-1">Build Streaks</h3>
                <p className="text-gray-600 text-sm">Get 3 in a row correct for bonus points!</p>
              </div>
            </div>
          </div>

          <button
            onClick={() => setGameState("playing")}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 text-white font-black text-xl shadow-xl hover:shadow-2xl transition transform hover:scale-105"
          >
            Check Inbox 📬
          </button>
        </motion.div>
      </div>
    );
  }

  if (gameState === "complete") {
    const accuracy = Math.round((correctAnswers / EMAILS.length) * 100);
    const perfect = correctAnswers === EMAILS.length;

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
              {perfect ? "🏆" : accuracy >= 80 ? "🎯" : accuracy >= 60 ? "👍" : "📚"}
            </motion.div>
            <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-600 mb-3">
              {perfect ? "Perfect Score!" : accuracy >= 80 ? "Great Job!" : accuracy >= 60 ? "Good Work!" : "Keep Learning!"}
            </h1>
            <p className="text-xl text-gray-600">
              {perfect ? "You caught every phish!" : "Inbox secured."}
            </p>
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
                {correctAnswers}/{EMAILS.length}
              </div>
              <div className="text-xs font-bold text-gray-600">CORRECT</div>
            </div>
            <div className="bg-gradient-to-br from-purple-100 to-pink-100 rounded-2xl p-6 text-center border-2 border-purple-200">
              <div className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 mb-1">
                {accuracy}%
              </div>
              <div className="text-xs font-bold text-gray-600">ACCURACY</div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-6 mb-8 border-2 border-blue-200">
            <h3 className="font-black text-gray-800 mb-3">🎓 What You Learned</h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-start gap-2">
                <span className="text-green-600">✓</span>
                <span>Always check the sender's email domain carefully</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600">✓</span>
                <span>Be suspicious of urgent requests or threats</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600">✓</span>
                <span>Hover over links before clicking (check the URL)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600">✓</span>
                <span>Never share sensitive info via email</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600">✓</span>
                <span>When in doubt, verify through official channels</span>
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
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 text-white font-bold hover:shadow-xl transition"
            >
              Play Again
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const currentEmail = EMAILS[currentEmailIndex];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      {/* HUD */}
      <div className="max-w-4xl mx-auto mb-4">
        <div className="bg-white rounded-2xl p-4 shadow-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div>
                <div className="text-xs text-gray-500 font-bold mb-1">SCORE</div>
                <div className="text-3xl font-black text-amber-500">{score}</div>
              </div>
              <div className="h-12 w-px bg-gray-200"></div>
              <div>
                <div className="text-xs text-gray-500 font-bold mb-1">STREAK</div>
                <div className="text-2xl font-black text-purple-500">🔥 {streak}</div>
              </div>
            </div>

            <div className="text-right">
              <div className="text-xs text-gray-500 font-bold mb-1">PROGRESS</div>
              <div className="text-2xl font-black text-gray-800">{currentEmailIndex + 1}/{EMAILS.length}</div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4 h-2 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-pink-500 to-rose-500 transition-all duration-300"
              style={{ width: `${((currentEmailIndex + 1) / EMAILS.length) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Email View */}
      <div className="max-w-4xl mx-auto">
        <AnimatePresence mode="wait">
          {feedback.show ? (
            <motion.div
              key="feedback"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className={`bg-white rounded-3xl p-12 shadow-2xl border-4 ${
                feedback.correct ? "border-green-500" : "border-red-500"
              }`}
            >
              <div className="text-center">
                <div className="text-9xl mb-6">{feedback.correct ? "✅" : "❌"}</div>
                <h2 className="text-3xl font-black mb-4">{feedback.message}</h2>
                {!feedback.correct && selectedEmail && selectedEmail.isPhishing && (
                  <div className="bg-red-50 rounded-2xl p-4 border border-red-200">
                    <h3 className="font-bold text-red-800 mb-2">Red Flags:</h3>
                    <ul className="text-sm text-red-700 space-y-1">
                      {selectedEmail.redFlags.map((flag, idx) => (
                        <li key={idx}>🚩 {flag}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="email"
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-200"
            >
              {/* Email Header */}
              <div className="bg-gradient-to-r from-gray-800 to-gray-900 p-6 text-white">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-400 to-rose-500 flex items-center justify-center text-2xl">
                    📧
                  </div>
                  <div className="flex-1">
                    <div className="text-sm text-gray-300">FROM</div>
                    <div className="font-bold text-lg">{currentEmail.from}</div>
                  </div>
                </div>
                <h2 className="text-2xl font-black mb-2">{currentEmail.subject}</h2>
                <p className="text-gray-300 text-sm">{currentEmail.preview}</p>
              </div>

              {/* Email Body */}
              <div className="p-8">
                <pre className="whitespace-pre-wrap text-gray-700 leading-relaxed font-sans">
                  {currentEmail.fullBody}
                </pre>
              </div>

              {/* Decision Buttons */}
              <div className="p-6 bg-gray-50 border-t border-gray-200 flex gap-4">
                <button
                  onClick={() => handleDecision(false)}
                  className="flex-1 py-4 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 text-white font-black text-lg hover:shadow-xl transition transform hover:scale-105"
                >
                  ✅ Safe - It's Legit
                </button>
                <button
                  onClick={() => handleDecision(true)}
                  className="flex-1 py-4 rounded-xl bg-gradient-to-r from-red-500 to-rose-500 text-white font-black text-lg hover:shadow-xl transition transform hover:scale-105"
                >
                  🚨 Report Phishing
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
