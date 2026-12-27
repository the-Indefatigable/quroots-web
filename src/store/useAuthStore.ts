'use client';

import { useMemo } from 'react';
import { useSession, signIn, signOut } from 'next-auth/react';
import { create } from 'zustand';

// Keep only UI state in Zustand (modal visibility and why it opened)
const useAuthUIStore = create<{
  showLoginModal: boolean;
  loginReason: string | null;
  setShowLoginModal: (v: boolean, reason?: string) => void;
}>((set) => ({
  showLoginModal: false,
  loginReason: null,
  setShowLoginModal: (show, reason) => set({ showLoginModal: show, loginReason: show ? reason ?? null : null }),
}));

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  role: string;
  streakDays: number | null;
  lastActive: string | null;
  // Backward compat alias
  avatarUrl?: string | null;
}

// Sign-in returns people to the page they were on, not a fixed dashboard.
const here = () => (typeof window === 'undefined' ? '/dashboard' : window.location.href);

// Ends the session, then checks that it is really gone before leaving the page. The library's own
// redirect goes home even when the server refused, which left people signed in without knowing.
async function signOutAndCheck(): Promise<boolean> {
  try {
    await signOut({ redirect: false });
    const res = await fetch('/api/auth/session', { cache: 'no-store' });
    if (!res.ok || (await res.json())?.user) return false;
  } catch {
    return false;
  }
  window.location.assign('/'); // a full load, so nothing from the account stays on screen
  return true;
}

export function useAuthStore() {
  const { data: session, status } = useSession();
  const { showLoginModal, loginReason, setShowLoginModal } = useAuthUIStore();

  // Same object until the session changes. Built fresh on every render, it restarted every effect
  // that depends on `user`, and those that fetch and set state looped until the rate limit.
  const sessionUser = session?.user;
  const user = useMemo<AuthUser | null>(() => {
    if (!sessionUser) return null;
    return {
      id: sessionUser.id,
      email: sessionUser.email!,
      name: sessionUser.name ?? null,
      image: sessionUser.image ?? null,
      avatarUrl: sessionUser.image ?? null, // backward compat
      role: sessionUser.role ?? 'student',
      streakDays: sessionUser.streakDays ?? 0,
      lastActive: sessionUser.lastActive ?? null,
    };
  }, [sessionUser]);

  return {
    user,
    isLoading: status === 'loading',
    showLoginModal,
    loginReason,
    setShowLoginModal,
    /** Opens the sign-in sheet; `reason` says what signing in is for. */
    login: (reason?: string) => setShowLoginModal(true, reason),
    signInWithGoogle: () => signIn('google', { callbackUrl: here() }),
    signInWithEmail: (email: string) => signIn('resend', { email, callbackUrl: here(), redirect: false }),
    /** Signs out and goes home. Resolves false, and stays put, when the person is still signed in. */
    logout: signOutAndCheck,
  };
}
