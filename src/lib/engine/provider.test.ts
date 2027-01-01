import { describe, expect, it, vi } from "vitest";
import { OpenAICompatibleAgentAdapter, createLiveAgentAdapterFromEnv, isLiveAgentConfigured } from "./provider";

describe("provider adapter boundary", () => {
  it("keeps demo mode independent from live provider configuration", () => {
    expect(isLiveAgentConfigured({})).toBe(false);
    expect(createLiveAgentAdapterFromEnv({})).toBeNull();
  });

  it("rejects incomplete provider configuration", () => {
    expect(() => createLiveAgentAdapterFromEnv({ AGENT_API_KEY: "secret" } ))
      .toThrow(/requires AGENT_API_BASE_URL/i);
  });

  it("uses the secret only in the server-side authorization header", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({
      choices: [{ message: { content: JSON.stringify({ type: "action", action: { tool: "list_files" } }) } }]
    }), { status: 200, headers: { "content-type": "application/json" } }));
    const adapter = new OpenAICompatibleAgentAdapter({
      baseUrl: "https://provider.example/v1",
      apiKey: "server-only-test-key",
      model: "test-model"
    }, fetcher);

    const decision = await adapter.nextAction({ history: [], step: 1 });

    expect(decision).toEqual({ type: "action", action: { tool: "list_files" } });
    expect(fetcher.mock.calls[0]?.[0]).toBe("https://provider.example/v1/chat/completions");
    expect(new Headers(fetcher.mock.calls[0]?.[1]?.headers).get("authorization"))
      .toBe("Bearer server-only-test-key");
    expect(JSON.stringify(decision)).not.toContain("server-only-test-key");
  });

  it("requires all provider settings before enabling a live adapter", () => {
    expect(isLiveAgentConfigured({ AGENT_API_BASE_URL: "https://provider.test", AGENT_MODEL: "model" })).toBe(false);
    expect(() => createLiveAgentAdapterFromEnv({
      AGENT_API_BASE_URL: "https://provider.test",
      AGENT_API_KEY: "key",
      AGENT_MODEL: "model"
    })).not.toThrow();
  });

  it("rejects a provider URL with embedded credentials", () => {
    expect(() => new OpenAICompatibleAgentAdapter({
      baseUrl: "https://user:pass@provider.example/v1",
      apiKey: "test-key",
      model: "test-model"
    })).toThrow(/cannot contain credentials/i);
  });

  it("rejects malformed or invalid model responses", async () => {
    const malformedFetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response("not json", { status: 200 }));
    const malformedAdapter = new OpenAICompatibleAgentAdapter({
      baseUrl: "https://provider.example/v1", apiKey: "test-key", model: "test-model"
    }, malformedFetcher);

    await expect(malformedAdapter.nextAction({ history: [], step: 1 })).rejects.toThrow(/malformed JSON/i);

    const invalidFetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({
      choices: [{ message: { content: JSON.stringify({ type: "action", action: { tool: "shell" } }) } }]
    }), { status: 200 }));
    const invalidAdapter = new OpenAICompatibleAgentAdapter({
      baseUrl: "https://provider.example/v1", apiKey: "test-key", model: "test-model"
    }, invalidFetcher);

    await expect(invalidAdapter.nextAction({ history: [], step: 1 })).rejects.toThrow();
  });

  it("does not leak provider response errors", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response("secret body", { status: 500 }));
    const adapter = new OpenAICompatibleAgentAdapter({
      baseUrl: "https://provider.example/v1", apiKey: "test-key", model: "test-model"
    }, fetcher);

    await expect(adapter.nextAction({ history: [], step: 1 })).rejects.toThrow(/unsuccessful response/i);
  });

  it("rejects a non-loopback HTTP provider endpoint", () => {
    expect(() => new OpenAICompatibleAgentAdapter({
      baseUrl: "http://provider.example/v1",
      apiKey: "test-key",
      model: "test-model"
    })).toThrow(/HTTPS/i);
  });
});
