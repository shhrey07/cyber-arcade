// Puter.js global loader + auth / AI helpers (docs: https://docs.puter.com)
// Users sign in with their Puter account to run the live AI agent and claim certificates.

export type PuterUser = Readonly<{ username: string; email?: string; uuid?: string }>;

type PuterChatResponse = {
  message?: { content?: unknown } | unknown;
  choices?: Array<{ message?: { content?: unknown } }>;
  text?: string;
};

declare global {
  interface Window {
    puter?: {
      auth: {
        signIn: (options?: { attempt_temp_user_creation?: boolean; request_auth?: boolean }) => Promise<unknown>;
        signOut: () => Promise<void>;
        isSignedIn: () => Promise<boolean> | boolean;
        getUser: () => Promise<PuterUser>;
      };
      ai: {
        chat: (
          prompt: string | Array<{ role: string; content: string }>,
          options?: { model?: string; stream?: boolean; temperature?: number; max_tokens?: number }
        ) => Promise<string | PuterChatResponse | AsyncIterable<unknown>>;
      };
    };
  }
}

const PUTER_SCRIPT_URL = "https://js.puter.com/v2/";

export async function loadPuterScript(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  if (window.puter?.auth) return true;

  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${PUTER_SCRIPT_URL}"]`);
    const script = existing ?? document.createElement("script");
    if (!existing) {
      script.src = PUTER_SCRIPT_URL;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
    const timeout = window.setTimeout(() => settle(false), 8000);
    const settle = (ok: boolean): void => {
      window.clearTimeout(timeout);
      if (!ok) script.remove();
      script.removeEventListener("load", onLoad);
      script.removeEventListener("error", onError);
      resolve(ok);
    };
    const onLoad = (): void => settle(Boolean(window.puter?.auth));
    const onError = (): void => settle(false);
    if (window.puter?.auth) return settle(true);
    script.addEventListener("load", onLoad);
    script.addEventListener("error", onError);
  });
}

export async function isPuterAvailable(): Promise<boolean> {
  return loadPuterScript();
}

export async function signInWithPuter(): Promise<PuterUser | null> {
  if (typeof window === "undefined" || !window.puter) return null;
  try {
    await window.puter.auth.signIn();
    return await getPuterUser();
  } catch (error) {
    console.error("Puter sign-in failed:", error);
    return null;
  }
}

export async function signOutFromPuter(): Promise<void> {
  if (typeof window === "undefined" || !window.puter) return;
  try {
    await window.puter.auth.signOut();
  } catch (error) {
    console.error("Puter sign-out failed:", error);
  }
}

export async function getPuterUser(): Promise<PuterUser | null> {
  if (typeof window === "undefined" || !window.puter?.auth) return null;
  try {
    const user = await window.puter.auth.getUser();
    return user && typeof user.username === "string" ? user : null;
  } catch {
    return null;
  }
}

export async function isSignedIn(): Promise<boolean> {
  if (typeof window === "undefined" || !window.puter?.auth) return false;
  try {
    return Boolean(await window.puter.auth.isSignedIn());
  } catch {
    return false;
  }
}

function extractText(value: unknown): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(extractText).join("");
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    if (typeof record.text === "string") return record.text;
    if (typeof record.content === "string") return record.content;
    if (Array.isArray(record.content)) return extractText(record.content);
  }
  return "";
}

export async function puterChat(
  prompt: string | Array<{ role: string; content: string }>,
  options: { model?: string; stream?: boolean } = {}
): Promise<string> {
  if (typeof window === "undefined" || !window.puter?.ai) {
    throw new Error("Puter.js is not loaded. Sign in with Puter to use the live model.");
  }

  const result = await window.puter.ai.chat(prompt, {
    model: options.model || "gpt-6-luna",
    stream: false
  });

  if (typeof result === "string") return result;
  if (Symbol.asyncIterator in Object(result)) {
    let full = "";
    for await (const chunk of result as AsyncIterable<unknown>) {
      full += extractText(chunk);
    }
    return full;
  }
  const response = result as PuterChatResponse;
  const fromMessage = extractText(response?.message);
  if (fromMessage) return fromMessage;
  const fromChoices = extractText(response?.choices?.[0]?.message);
  if (fromChoices) return fromChoices;
  return extractText(response);
}
