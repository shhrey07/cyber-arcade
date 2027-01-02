"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { useProgress } from "@/components/arcade/progress";
import {
  getPuterUser,
  isSignedIn,
  loadPuterScript,
  signInWithPuter,
  signOutFromPuter,
  type PuterUser
} from "@/lib/puter/puter";

type PuterAuthContextValue = Readonly<{
  ready: boolean;
  signedIn: boolean;
  user: PuterUser | null;
  authError: string | null;
  signIn: () => Promise<boolean>;
  signOut: () => Promise<void>;
}>;

const PuterAuthContext = createContext<PuterAuthContextValue>({
  ready: false,
  signedIn: false,
  user: null,
  authError: null,
  signIn: async () => false,
  signOut: async () => undefined
});

export function usePuterAuth(): PuterAuthContextValue {
  return useContext(PuterAuthContext);
}

export function PuterAuthProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const [ready, setReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [user, setUser] = useState<PuterUser | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (!document.cookie.includes("arcade_auth=1")) return;
    let active = true;
    void (async () => {
      const loaded = await loadPuterScript();
      if (!active) return;
      setReady(loaded);
      if (!loaded) return;
      const authenticated = await isSignedIn();
      if (!active) return;
      setSignedIn(authenticated);
      if (authenticated) setUser(await getPuterUser());
    })();
    return () => { active = false; };
  }, []);

  const signIn = useCallback(async (): Promise<boolean> => {
    setAuthError(null);
    const loaded = await loadPuterScript();
    if (!loaded) {
      setAuthError("Puter could not load. Check your connection and try again.");
      return false;
    }
    const nextUser = await signInWithPuter();
    if (!nextUser) {
      setAuthError("Puter sign-in was cancelled or blocked by the browser.");
      return false;
    }
    document.cookie = "arcade_auth=1; Path=/; SameSite=Lax";
    setReady(true);
    setUser(nextUser);
    setSignedIn(true);
    return true;
  }, []);

  const signOut = useCallback(async (): Promise<void> => {
    document.cookie = "arcade_auth=; Path=/; Max-Age=0; SameSite=Lax";
    await signOutFromPuter();
    setSignedIn(false);
    setUser(null);
    setAuthError(null);
  }, []);

  return (
    <PuterAuthContext.Provider value={{ ready, signedIn, user, authError, signIn, signOut }}>
      {children}
    </PuterAuthContext.Provider>
  );
}

export function ArcadeBrand({ compact = false }: Readonly<{ compact?: boolean }>) {
  return (
    <Link className="brand" href="/" aria-label="Cyber Arcade home">
{/* eslint-disable-next-line @next/next/no-img-element */}
      <span className="brand-mark" aria-hidden="true"><img src="/icons/cyber-arcade-mark.svg" alt="" /></span>
      <span>
        <strong>CYBER ARCADE</strong>
        <small>{compact ? "LEARN · PLAY · SECURE" : "FIELD INTELLIGENCE · 01"}</small>
      </span>
    </Link>
  );
}

export function PuterAuthButton({ compact = false }: Readonly<{ compact?: boolean }>) {
  const progress = useProgress();
  const { signedIn, user, authError, signIn, signOut } = usePuterAuth();
  const [busy, setBusy] = useState(false);

  return (
    <div className="puter-controls">
      {!compact && <span className="xp-pill" title="Experience points earned from missions">★ <span data-xp>{progress.xp}</span> XP</span>}
      {authError && <span role="alert" className="auth-message">{authError}</span>}
      {signedIn && user ? (
        <div className="puter-button signed-in" title={`Signed in as ${user.username}`}>
          <span aria-hidden="true">◉</span>
          <span>{user.username}</span>
          <button type="button" className="puter-signout" onClick={() => void signOut()} aria-label="Sign out of Puter">OUT</button>
        </div>
      ) : (
        <button
          type="button"
          className="puter-button"
          onClick={() => { setBusy(true); void signIn().finally(() => setBusy(false)); }}
          disabled={busy}
          title={authError ?? "Sign in with Puter to play live AI missions and claim certificates"}
        >
          <span aria-hidden="true">⚡</span>
          {busy ? "SIGNING IN…" : "SIGN IN WITH PUTER"}
        </button>
      )}
    </div>
  );
}

export function ArcadeHeader({ active = "", extra = null }: Readonly<{ active?: string; extra?: React.ReactNode }>) {
  return (
    <header className="topbar">
      <ArcadeBrand compact />
      <nav className="topbar-nav" aria-label="Main navigation">
        <Link className={`nav-link ${active === "arcade" ? "active" : ""}`} href="/">Arcade</Link>
        <Link className={`nav-link ${active === "manual" ? "active" : ""}`} href="/field-manual">Field Manual</Link>
        <Link className={`nav-link ${active === "benchmark" ? "active" : ""}`} href="/benchmark">Benchmark</Link>
        <Link className={`nav-link ${active === "profile" ? "active" : ""}`} href="/profile">Profile</Link>
      </nav>
      <div style={{ justifySelf: "end", display: "flex", alignItems: "center", gap: 10 }}>
        {extra}
        <PuterAuthButton />
      </div>
    </header>
  );
}
