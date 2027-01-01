import { describe, expect, it } from "vitest";
import { createLiveAgentAdapterFromEnv, isLiveAgentConfigured } from "./provider";

describe("provider adapter boundary", () => {
  it("keeps demo mode independent from live provider configuration", () => {
    expect(isLiveAgentConfigured({})).toBe(false);
    expect(createLiveAgentAdapterFromEnv({})).toBeNull();
  });

  it("returns null for live adapter (now handled client-side via Puter.js)", () => {
    expect(createLiveAgentAdapterFromEnv({
      AGENT_API_BASE_URL: "https://provider.test",
      AGENT_API_KEY: "key",
      AGENT_MODEL: "model"
    })).toBeNull();
  });

  it("always returns false for live agent configured (Puter.js is client-side)", () => {
    expect(isLiveAgentConfigured({
      AGENT_API_BASE_URL: "https://provider.test",
      AGENT_API_KEY: "key",
      AGENT_MODEL: "model"
    })).toBe(false);
  });
});