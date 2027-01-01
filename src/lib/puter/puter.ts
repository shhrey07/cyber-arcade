// Puter.js global script loader for Cyber Arcade
// This script loads Puter.js globally and provides helper functions for authentication

declare global {
  interface Window {
    puter: {
      auth: {
        signIn: () => Promise<void>;
        signOut: () => Promise<void>;
        isSignedIn: () => Promise<boolean>;
        getUser: () => Promise<{ username: string; email: string }>;
      };
      ai: {
        chat: (prompt: string, options?: { model?: string; stream?: boolean }) => Promise<string | AsyncIterable<string>>;
        txt2img: (prompt: string, testMode?: boolean) => Promise<string>;
        txt2speech: (text: string) => Promise<Blob>;
        speech2txt: (audio: Blob) => Promise<string>;
        img2txt: (imageUrl: string) => Promise<string>;
        txt2vid: (prompt: string) => Promise<string>;
        realtime: (options?: Record<string, unknown>) => Promise<unknown>;
      };
    };
  }
}

// Load Puter.js script
export async function loadPuterScript(): Promise<boolean> {
  if (typeof window === "undefined") return false;

  if (window.puter) {
    console.log("Puter.js already loaded");
    return true;
  }

  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://js.puter.com/v3.js";
    script.async = true;
    script.defer = true;
    script.onload = () => {
      console.log("Puter.js loaded successfully");
      resolve(true);
    };
    script.onerror = () => {
      console.error("Failed to load Puter.js");
      resolve(false);
    };
    document.head.appendChild(script);
  });
}

// Check Puter availability
export async function isPuterAvailable(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  await loadPuterScript();
  return window.puter && window.puter.auth ? true : false;
}

// Sign in with Puter
export async function signInWithPuter(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  try {
    await window.puter.auth.signIn();
    return true;
  } catch (error) {
    console.error("Puter sign-in failed:", error);
    return false;
  }
}

// Sign out from Puter
export async function signOutFromPuter(): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    await window.puter.auth.signOut();
  } catch (error) {
    console.error("Puter sign-out failed:", error);
  }
}

// Get current Puter user
export async function getPuterUser(): Promise<{ username: string; email: string } | null> {
  if (typeof window === "undefined") return null;
  try {
    const user = await window.puter.auth.getUser();
    return user || null;
  } catch (error) {
    console.error("Failed to get Puter user:", error);
    return null;
  }
}

// Check if user is signed in
export async function isSignedIn(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  try {
    return await window.puter.auth.isSignedIn();
  } catch (error) {
    console.error("Failed to check Puter sign-in status:", error);
    return false;
  }
}

// AI chat wrapper for Puter
export async function puterChat(
  prompt: string,
  options: { model?: string; stream?: boolean } = {}
): Promise<string> {
  if (typeof window === "undefined") {
    throw new Error("Puter chat only available in browser");
  }

  if (!window.puter) {
    throw new Error("Puter.js not loaded");
  }

  try {
    const result = await window.puter.ai.chat(prompt, {
      model: options.model || "gpt-6-luna",
      stream: options.stream || false,
    });

    if (typeof result === "string") {
      return result;
    } else {
      // Handle streaming response
      let fullResponse = "";
      for await (const chunk of result) {
        fullResponse += chunk;
      }
      return fullResponse;
    }
  } catch (error) {
    throw new Error(`Puter AI chat failed: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}