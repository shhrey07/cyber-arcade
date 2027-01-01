import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    exclude: ["src/lib/engine/engine.test.ts", "src/lib/persistence/run-store.test.ts"],
    pool: "threads",
    coverage: {
      provider: "v8",
      include: ["src/lib/engine/**/*.ts", "src/lib/persistence/**/*.ts"],
      exclude: ["src/**/*.test.ts", "src/lib/engine/engine.test.ts", "src/lib/persistence/run-store.test.ts"],
      thresholds: {
        statements: 80,
        branches: 80,
        functions: 80,
        lines: 80
      }
    }
  }
});
