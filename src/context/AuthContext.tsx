import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  updateProfile,
  User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { auth, db, isDemoMode } from '../config/firebase';
import { demoStore } from '../services/demoStore';
import type { User } from '../types/models';
import { track } from '../services/analytics';

type AuthUser = User & { uid: string };

type AuthContextValue = {
  user: AuthUser | null;
  firebaseUser: FirebaseUser | null;
  loading: boolean;
  isDemoMode: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  completeOnboarding: (input: {
    displayName: string;
    dateOfBirth: number;
    username: string;
  }) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
  needsOnboarding: boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function blankUser(email: string): User {
  return {
    displayName: '',
    email,
    createdAt: Date.now(),
    coinBalance: 0,
    totalPoints: 0,
    currentStreak: 0,
    friendIds: [],
    dateOfBirth: 0,
    username: '',
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);

  const loadDemo = useCallback(async () => {
    const demo = await demoStore.getUser();
    setUser(demo);
    setLoading(false);
  }, []);

  const fetchProfile = useCallback(async (fbUser: FirebaseUser) => {
    const snap = await getDoc(doc(db, 'users', fbUser.uid));
    if (snap.exists()) {
      setUser({ uid: fbUser.uid, ...(snap.data() as User) });
    } else {
      const stub = { uid: fbUser.uid, ...blankUser(fbUser.email ?? '') };
      setUser(stub);
    }
  }, []);

  useEffect(() => {
    if (isDemoMode) {
      void loadDemo();
      return;
    }

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        try {
          await fetchProfile(fbUser);
        } catch (e) {
          console.warn('profile load failed', e);
          setUser({ uid: fbUser.uid, ...blankUser(fbUser.email ?? '') });
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return unsub;
  }, [fetchProfile, loadDemo]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (isDemoMode) {
      const existing = await demoStore.getUser();
      if (existing && existing.email === email) {
        setUser(existing);
      } else {
        const uid = `demo-${Date.now()}`;
        const next = { uid, ...blankUser(email), displayName: '', dateOfBirth: 0 };
        await demoStore.saveUser(next);
        setUser(next);
      }
      await track('sign_in', { mode: 'demo' });
      return;
    }
    await signInWithEmailAndPassword(auth, email, password);
    await track('sign_in');
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    if (isDemoMode) {
      const uid = `demo-${Date.now()}`;
      const next = { uid, ...blankUser(email) };
      await demoStore.saveUser(next);
      setUser(next);
      await track('sign_up', { mode: 'demo' });
      return;
    }
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await setDoc(doc(db, 'users', cred.user.uid), {
      ...blankUser(email),
      createdAt: serverTimestamp(),
    });
    await track('sign_up');
  }, []);

  const completeOnboarding = useCallback(
    async (input: { displayName: string; dateOfBirth: number; username: string }) => {
      if (!user) return;
      const next: AuthUser = {
        ...user,
        displayName: input.displayName.trim(),
        dateOfBirth: input.dateOfBirth,
        username: input.username.trim().toLowerCase(),
      };
      if (isDemoMode) {
        await demoStore.saveUser(next);
        setUser(next);
        return;
      }
      await updateDoc(doc(db, 'users', user.uid), {
        displayName: next.displayName,
        dateOfBirth: next.dateOfBirth,
        username: next.username,
      });
      if (firebaseUser) {
        await updateProfile(firebaseUser, { displayName: next.displayName });
      }
      setUser(next);
    },
    [user, firebaseUser],
  );

  const signOut = useCallback(async () => {
    if (isDemoMode) {
      await demoStore.clearUser();
      setUser(null);
      return;
    }
    await firebaseSignOut(auth);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    if (isDemoMode) {
      setUser(await demoStore.getUser());
      return;
    }
    if (firebaseUser) await fetchProfile(firebaseUser);
  }, [firebaseUser, fetchProfile]);

  const needsOnboarding = !!user && (!user.displayName || !user.dateOfBirth);

  const value = useMemo(
    () => ({
      user,
      firebaseUser,
      loading,
      isDemoMode,
      signIn,
      signUp,
      completeOnboarding,
      signOut,
      refreshUser,
      needsOnboarding,
    }),
    [
      user,
      firebaseUser,
      loading,
      signIn,
      signUp,
      completeOnboarding,
      signOut,
      refreshUser,
      needsOnboarding,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
