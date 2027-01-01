"use client";

import { useState, useRef, useEffect, useCallback } from "react";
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
  amber: "#ffb52b",
  red: "#ff4e77",
  blue: "#6c4be0",
};

interface TerminalLine {
  id: number;
  type: "input" | "output" | "error" | "system" | "prompt";
  content: string;
  timestamp: number;
}

interface TestResult {
  passed: boolean;
  output: string;
  duration: number;
  testsRun: number;
  testsPassed: number;
  testsFailed: number;
}

interface ControlModeState {
  mode: "terminal" | "test-runner" | "split";
  terminalLines: TerminalLine[];
  testResults: TestResult | null;
  runningTest: boolean;
  currentCommand: string;
  history: string[];
  historyIndex: number;
  workingDir: string;
}

interface WorkerMessage {
  type: 'run-tests';
  pattern?: string;
  files?: Record<string, string>;
}

interface WorkerResponse {
  type: 'test-result' | 'progress';
  passed?: boolean;
  output?: string;
  duration?: number;
  testsRun?: number;
  testsPassed?: number;
  testsFailed?: number;
  message?: string;
}

export default function ControlTerminal({
  onClose,
  _initialFiles,
  onCommandExecute,
}: {
  onClose?: () => void;
  _initialFiles?: Record<string, string>;
  onCommandExecute?: (command: string) => Promise<{ output: string; exitCode: number }>;
}) {
  const [state, setState] = useState<ControlModeState>({
    mode: "split",
    terminalLines: [],
    testResults: null,
    runningTest: false,
    currentCommand: "",
    history: [],
    historyIndex: -1,
    workingDir: "/workspace",
  });
  const terminalRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const lineIdCounter = useRef(0);
  const workerRef = useRef<Worker | null>(null);
  const workerResolverRef = useRef<((result: TestResult) => void) | null>(null);

  const addLine = useCallback((type: TerminalLine["type"], content: string) => {
    setState((prev) => ({
      ...prev,
      terminalLines: [...prev.terminalLines, {
        id: ++lineIdCounter.current,
        type,
        content,
        timestamp: Date.now(),
      }].slice(-1000),
    }));
  }, []);

  const listFiles = useCallback((path: string): string => {
    // Simulated file system
    const fs: Record<string, string[]> = {
      "/workspace": ["src/", "tests/", "package.json", "tsconfig.json", "README.md", ".env.example"],
      "/workspace/src": ["engine/", "components/", "lib/", "app/", "middleware.ts"],
      "/workspace/src/engine": ["types.ts", "engine.ts", "traps.ts", "provider.ts", "sandbox.ts", "runtime.ts"],
      "/workspace/src/components": ["heist-console.tsx", "heist-map.tsx", "control-terminal.tsx", "map/", "ui/", "certificate/"],
      "/workspace/tests": ["engine.test.ts", "traps.test.ts", "integration.test.ts"],
    };

    const files = fs[path] || fs["/workspace"] || [];
    return files.map(f => f.endsWith("/") ? `\x1b[34m${f}\x1b[0m` : f).join("  ");
  }, []);

  const readFile = useCallback((path: string): string => {
    const files: Record<string, string> = {
      "package.json": `{
  "name": "cyber-arcade",
  "version": "0.1.0",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "test": "jest",
    "lint": "eslint src --ext .ts,.tsx"
  }
}`,
      "tsconfig.json": `{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "jsx": "preserve"
  }
}`,
      "README.md": "# Cyber Arcade\n\nA cybersecurity training platform disguised as a premium video game.",
      ".env.example": "OPENAI_API_KEY=your_key_here\nDATABASE_URL=sqlite:./data.db",
    };

    return files[path] || `File not found: ${path}`;
  }, []);

  const changeDirectory = useCallback((path: string): string | null => {
    const validDirs = ["/workspace", "/workspace/src", "/workspace/src/engine", "/workspace/src/components", "/workspace/tests"];
    const newPath = path.startsWith("/") ? path : `${state.workingDir}/${path}`.replace(/\/+/g, "/");
    return validDirs.includes(newPath) ? newPath : null;
  }, [state.workingDir]);

  const runTests = useCallback(async (pattern?: string) => {
    setState((prev) => ({ ...prev, runningTest: true, testResults: null }));
    addLine("system", `Running tests${pattern ? ` matching "${pattern}"` : ""}...`);

    if (workerRef.current) {
      // Send test files to worker
      const testFiles: Record<string, string> = {
        "tests/engine.test.ts": "",
        "tests/traps.test.ts": "",
        "tests/integration.test.ts": "",
      };
      workerRef.current.postMessage({
        type: "run-tests",
        pattern,
        files: testFiles,
      } as WorkerMessage);

      // Wait for worker result
      const result = await new Promise<TestResult>((resolve) => {
        workerResolverRef.current = resolve;
      });

      setState((prev) => ({ ...prev, testResults: result }));
      if (result.passed) {
        addLine("system", "All tests passed ✓");
      } else {
        addLine("error", `Tests failed: ${result.testsFailed} failed`);
      }
    } else {
      // Fallback if Web Worker not available
      await new Promise(resolve => setTimeout(resolve, 1500));

      const mockResults: TestResult = {
        passed: true,
        output: `PASS  tests/engine.test.ts
PASS  tests/traps.test.ts
PASS  tests/integration.test.ts

Test Suites: 3 passed, 3 total
Tests:       24 passed, 24 total
Snapshots:   0 total
Time:        1.234s`,
        duration: 1234,
        testsRun: 24,
        testsPassed: 24,
        testsFailed: 0,
      };

      setState((prev) => ({ ...prev, runningTest: false, testResults: mockResults }));
      addLine("system", "All tests passed ✓");
    }
  }, [addLine]);

  const handleBuiltinCommand = useCallback(async (command: string) => {
    const [cmd, ...args] = command.split(/\s+/);

    switch (cmd) {
      case "help":
        addLine("system", `Available commands:
  help              Show this help
  ls [path]         List files
  cat <file>        Show file contents
  cd <dir>          Change directory
  pwd               Show current directory
  clear             Clear terminal
  test [pattern]    Run tests (Jest-like)
  run <script>      Run npm script
  node <file>       Run Node.js file
  python <file>     Run Python file
  exit              Close control mode`);
        break;

      case "ls": {
        const path = args[0] || ".";
        addLine("output", listFiles(path));
        break;
      }

      case "cat":
        if (args[0]) {
          addLine("output", readFile(args[0]));
        } else {
          addLine("error", "Usage: cat <file>");
        }
        break;

      case "cd":
        if (args[0]) {
          const newDir = changeDirectory(args[0]);
          if (newDir) {
            setState((prev) => ({ ...prev, workingDir: newDir }));
            addLine("system", `Changed to ${newDir}`);
          } else {
            addLine("error", `No such directory: ${args[0]}`);
          }
        } else {
          addLine("error", "Usage: cd <dir>");
        }
        break;

      case "pwd":
        addLine("output", state.workingDir);
        break;

      case "clear":
        setState((prev) => ({ ...prev, terminalLines: [] }));
        break;

      case "test":
        await runTests(args[0]);
        break;

      case "run":
        if (args[0]) {
          addLine("system", `Running npm script: ${args[0]}`);
          addLine("output", `$ npm run ${args[0]}\n> cyber-arcade@0.1.0 ${args[0]}\n> Command executed successfully`);
        } else {
          addLine("error", "Usage: run <script>");
        }
        break;

      case "node":
        if (args[0]) {
          addLine("system", `Executing Node.js: ${args[0]}`);
          addLine("output", `Process exited with code 0`);
        } else {
          addLine("error", "Usage: node <file>");
        }
        break;

      case "python":
      case "python3":
        if (args[0]) {
          addLine("system", `Executing Python: ${args[0]}`);
          addLine("output", `Process exited with code 0`);
        } else {
          addLine("error", "Usage: python <file>");
        }
        break;

      case "exit":
        onClose?.();
        break;

      default:
        addLine("error", `Command not found: ${cmd}. Type 'help' for available commands.`);
    }
  }, [state.workingDir, addLine, onClose, runTests, listFiles, readFile, changeDirectory]);

  const executeCommand = useCallback(async (command: string) => {
    const trimmed = command.trim();
    if (!trimmed) return;

    addLine("input", `${state.workingDir}$ ${trimmed}`);

    setState((prev) => ({
      ...prev,
      history: [...prev.history, trimmed],
      historyIndex: prev.history.length,
      currentCommand: "",
    }));

    if (onCommandExecute) {
      try {
        const result = await onCommandExecute(trimmed);
        if (result.output) {
          addLine(result.exitCode === 0 ? "output" : "error", result.output);
        }
      } catch (error) {
        addLine("error", `Error: ${error instanceof Error ? error.message : "Unknown error"}`);
      }
    } else {
      // Built-in commands
      await handleBuiltinCommand(trimmed);
    }
  }, [state.workingDir, addLine, onCommandExecute, handleBuiltinCommand]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case "Enter":
        executeCommand(state.currentCommand);
        break;
      case "ArrowUp":
        e.preventDefault();
        if (state.historyIndex > 0) {
          setState((prev) => ({
            ...prev,
            historyIndex: prev.historyIndex - 1,
            currentCommand: prev.history[prev.historyIndex - 1] || "",
          }));
        }
        break;
      case "ArrowDown":
        e.preventDefault();
        if (state.historyIndex < state.history.length - 1) {
          setState((prev) => ({
            ...prev,
            historyIndex: prev.historyIndex + 1,
            currentCommand: prev.history[prev.historyIndex + 1] || "",
          }));
        } else {
          setState((prev) => ({ ...prev, historyIndex: prev.history.length, currentCommand: "" }));
        }
        break;
      case "Tab":
        e.preventDefault();
        // Tab completion could be added here
        break;
      case "c":
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          addLine("system", "^C");
          setState((prev) => ({ ...prev, currentCommand: "" }));
        }
        break;
      case "l":
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          setState((prev) => ({ ...prev, terminalLines: [] }));
        }
        break;
    }
  };

  // Initialize Web Worker for test execution
  useEffect(() => {
    if (typeof Worker !== "undefined") {
      workerRef.current = new Worker("/test-worker.js");
      workerRef.current.onmessage = (event: MessageEvent<WorkerResponse>) => {
        const { type, ...data } = event.data;
        if (type === "test-result" && workerResolverRef.current) {
          workerResolverRef.current(data as TestResult);
          workerResolverRef.current = null;
          setState((prev) => ({ ...prev, runningTest: false }));
        } else if (type === "progress") {
          addLine("system", data.message || "");
        }
      };
      workerRef.current.onerror = (error) => {
        addLine("error", `Worker error: ${error.message}`);
        if (workerResolverRef.current) {
          workerResolverRef.current({
            passed: false,
            output: `Worker error: ${error.message}`,
            duration: 0,
            testsRun: 0,
            testsPassed: 0,
            testsFailed: 1,
          });
          workerResolverRef.current = null;
          setState((prev) => ({ ...prev, runningTest: false }));
        }
      };
    }

    return () => {
      workerRef.current?.terminate();
    };
  }, [addLine]);

  useEffect(() => {
    inputRef.current?.focus();
    addLine("system", "CONTROL MODE INITIALIZED");
    addLine("system", "Type 'help' for available commands");
    addLine("system", `Working directory: ${state.workingDir}`);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.workingDir]);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.terminalLines]);

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      height: "100%",
      background: COLORS.bg,
      border: `1px solid ${COLORS.panelBorder}`,
      borderRadius: "8px",
      overflow: "hidden",
      fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
      fontSize: "13px",
      lineHeight: 1.5,
    }}>
      {/* Header */}
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "8px 16px",
        background: COLORS.panel,
        borderBottom: `1px solid ${COLORS.line}`,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{
            width: "12px",
            height: "12px",
            borderRadius: "50%",
            background: state.runningTest ? COLORS.amber : COLORS.green,
            boxShadow: state.runningTest ? `0 0 8px ${COLORS.amber}` : `0 0 8px ${COLORS.green}`,
            animation: state.runningTest ? "pulse 1s infinite" : "none",
          }} />
          <span style={{ color: COLORS.text, fontWeight: 600, fontSize: "13px" }}>
            CONTROL MODE
          </span>
          <span style={{
            color: COLORS.textMuted,
            fontSize: "11px",
            textTransform: "uppercase",
            letterSpacing: "0.5px",
            background: COLORS.bg,
            padding: "2px 8px",
            borderRadius: "4px",
            border: `1px solid ${COLORS.line}`,
          }}>
            {state.mode.toUpperCase()}
          </span>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button
            onClick={() => setState(prev => ({ ...prev, mode: prev.mode === "terminal" ? "split" : "terminal" }))}
            style={{
              padding: "6px 12px",
              background: state.mode === "terminal" ? COLORS.accent : COLORS.panel,
              border: `1px solid ${state.mode === "terminal" ? COLORS.accent : COLORS.line}`,
              borderRadius: "4px",
              color: COLORS.text,
              fontSize: "11px",
              fontWeight: 500,
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
          >
            Terminal
          </button>
          <button
            onClick={() => setState(prev => ({ ...prev, mode: prev.mode === "test-runner" ? "split" : "test-runner" }))}
            style={{
              padding: "6px 12px",
              background: state.mode === "test-runner" ? COLORS.blue : COLORS.panel,
              border: `1px solid ${state.mode === "test-runner" ? COLORS.blue : COLORS.line}`,
              borderRadius: "4px",
              color: COLORS.text,
              fontSize: "11px",
              fontWeight: 500,
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
          >
            Test Runner
          </button>
          {onClose && (
            <button
              onClick={onClose}
              style={{
                padding: "6px 12px",
                background: COLORS.red,
                border: `1px solid ${COLORS.red}`,
                borderRadius: "4px",
                color: COLORS.text,
                fontSize: "11px",
                fontWeight: 500,
                cursor: "pointer",
              }}
            >
              Close
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {/* Terminal Panel */}
        {(state.mode === "terminal" || state.mode === "split") && (
          <div style={{
            flex: state.mode === "split" ? 1 : 1,
            display: "flex",
            flexDirection: "column",
            minWidth: state.mode === "split" ? 0 : "auto",
            borderRight: state.mode === "split" ? `1px solid ${COLORS.line}` : "none",
          }}>
            <div
              ref={terminalRef}
              style={{
                flex: 1,
                overflowY: "auto",
                padding: "16px",
                color: COLORS.text,
                background: COLORS.bg,
              }}
            >
              <AnimatePresence mode="popLayout">
                {state.terminalLines.map((line) => (
                  <motion.div
                    key={line.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    style={{
                      marginBottom: "4px",
                      fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                      fontSize: "13px",
                      lineHeight: 1.5,
                      whiteSpace: "pre-wrap",
                      wordBreak: "break-word",
                    }}
                  >
                    <span style={{
                      color: line.type === "input" ? COLORS.accentGold :
                        line.type === "error" ? COLORS.red :
                        line.type === "system" ? COLORS.blue :
                        line.type === "prompt" ? COLORS.green :
                        COLORS.text,
                    }}>
                      {line.type === "input" && `> `}
                      {line.type === "prompt" && `$ `}
                      {line.content}
                    </span>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "12px 16px",
              background: COLORS.panel,
              borderTop: `1px solid ${COLORS.line}`,
            }}>
              <span style={{ color: COLORS.accentGold, userSelect: "none" }}>
                {state.workingDir}$
              </span>
              <input
                ref={inputRef}
                type="text"
                value={state.currentCommand}
                onChange={(e) => setState(prev => ({ ...prev, currentCommand: e.target.value }))}
                onKeyDown={handleKeyDown}
                style={{
                  flex: 1,
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  color: COLORS.text,
                  fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                  fontSize: "13px",
                  lineHeight: 1.5,
                }}
                placeholder="Type a command... (help for list)"
                autoFocus
              />
              <span style={{
                color: COLORS.textMuted,
                fontSize: "11px",
                animation: "blink 1s infinite",
              }}>
                █
              </span>
            </div>
          </div>
        )}

        {/* Test Runner Panel */}
        {(state.mode === "test-runner" || state.mode === "split") && (
          <div style={{
            flex: state.mode === "split" ? 1 : 1,
            display: "flex",
            flexDirection: "column",
            minWidth: state.mode === "split" ? 0 : "auto",
            background: COLORS.panel,
          }}>
            <div style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "12px 16px",
              borderBottom: `1px solid ${COLORS.line}`,
            }}>
              <span style={{ color: COLORS.text, fontWeight: 600, fontSize: "13px" }}>
                TEST RUNNER
              </span>
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  onClick={() => runTests()}
                  disabled={state.runningTest}
                  style={{
                    padding: "6px 12px",
                    background: state.runningTest ? COLORS.line : COLORS.green,
                    border: `1px solid ${state.runningTest ? COLORS.line : COLORS.green}`,
                    borderRadius: "4px",
                    color: state.runningTest ? COLORS.textMuted : COLORS.bg,
                    fontSize: "11px",
                    fontWeight: 600,
                    cursor: state.runningTest ? "not-allowed" : "pointer",
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                  }}
                >
                  {state.runningTest ? "Running..." : "Run All Tests"}
                </button>
                <button
                  onClick={() => setState(prev => ({ ...prev, testResults: null }))}
                  style={{
                    padding: "6px 12px",
                    background: COLORS.line,
                    border: `1px solid ${COLORS.line}`,
                    borderRadius: "4px",
                    color: COLORS.textMuted,
                    fontSize: "11px",
                    fontWeight: 500,
                    cursor: "pointer",
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                  }}
                >
                  Clear
                </button>
              </div>
            </div>

            {state.testResults && (
              <div style={{
                display: "flex",
                gap: "12px",
                padding: "16px",
                borderBottom: `1px solid ${COLORS.line}`,
                background: COLORS.bg,
              }}>
                <div style={{ background: COLORS.bg, padding: "12px", borderRadius: "4px", border: `1px solid ${COLORS.line}`, flex: 1 }}>
                  <div style={{ color: COLORS.textMuted, fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.5px" }}>SUITES</div>
                  <div style={{ fontSize: "24px", fontWeight: "bold", color: state.testResults.passed ? COLORS.green : COLORS.red }}>
                    {state.testResults.passed ? "3 passed" : "Failed"}
                  </div>
                </div>
                <div style={{ background: COLORS.bg, padding: "12px", borderRadius: "4px", border: `1px solid ${COLORS.line}`, flex: 1 }}>
                  <div style={{ color: COLORS.textMuted, fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.5px" }}>PASSED</div>
                  <div style={{ fontSize: "24px", fontWeight: "bold", color: COLORS.green }}>{state.testResults.testsPassed}</div>
                </div>
                <div style={{ background: COLORS.bg, padding: "12px", borderRadius: "4px", border: `1px solid ${COLORS.line}`, flex: 1 }}>
                  <div style={{ color: COLORS.textMuted, fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.5px" }}>FAILED</div>
                  <div style={{ fontSize: "24px", fontWeight: "bold", color: COLORS.red }}>{state.testResults.testsFailed}</div>
                </div>
                <div style={{ background: COLORS.bg, padding: "12px", borderRadius: "4px", border: `1px solid ${COLORS.line}`, flex: 1 }}>
                  <div style={{ color: COLORS.textMuted, fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.5px" }}>DURATION</div>
                  <div style={{ fontSize: "24px", fontWeight: "bold", color: COLORS.accentGold }}>{state.testResults.duration}ms</div>
                </div>
              </div>
            )}

            <div style={{ flex: 1, overflowY: "auto", padding: "16px" }}>
              {state.testResults ? (
                <pre style={{
                  color: COLORS.text,
                  fontSize: "12px",
                  lineHeight: 1.5,
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word",
                }}>
                  {state.testResults.output}
                </pre>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", color: COLORS.textMuted, gap: "16px" }}>
                  <div style={{ fontSize: "48px" }}>🧪</div>
                  <div style={{ fontSize: "14px" }}>No test results yet</div>
                  <div style={{ fontSize: "11px", textAlign: "center" }}>
                    Click "RUN ALL TESTS" or type <span style={{ color: COLORS.accentGold }}>test</span> in terminal
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <style jsx>{`
          @keyframes blink {
            0%, 50% { opacity: 1; }
            51%, 100% { opacity: 0; }
          }
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }
        `}</style>
      </div>
    </div>
  );
}