import eslint from "eslint";
import eslintConfigNext from "eslint-config-next";
import tseslint from "typescript-eslint";

export default tseslint.config(
  ...eslintConfigNext,
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
      "react/no-unescaped-entities": "off",
      "react/display-name": "off",
      "react-hooks/set-state-in-effect": "off",
    },
  },
  {
    ignores: [
      ".next/**",
      "node_modules/**",
      "out/**",
      "dist/**",
      "*.config.*",
      "*.config.mjs",
      "*.config.ts",
    ],
  }
);