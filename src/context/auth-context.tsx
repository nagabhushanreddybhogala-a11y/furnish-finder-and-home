import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import {
  loginRequest,
  logoutRequest,
  readSession,
  registerRequest,
  updateProfileRequest,
  type User,
} from "@/services/auth";

interface AuthContextValue {
  user: User | null;
  /** False until the saved session has been read in the browser. */
  hydrated: boolean;
  login: (input: { email: string; password: string }) => Promise<User>;
  register: (input: { name: string; email: string; phone: string; password: string }) => Promise<User>;
  updateProfile: (changes: { name: string; phone: string }) => Promise<User>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setUser(readSession());
    setHydrated(true);
  }, []);

  const login = useCallback<AuthContextValue["login"]>(async (input) => {
    const next = await loginRequest(input);
    setUser(next);
    return next;
  }, []);

  const register = useCallback<AuthContextValue["register"]>(async (input) => {
    const next = await registerRequest(input);
    setUser(next);
    return next;
  }, []);

  const updateProfile = useCallback<AuthContextValue["updateProfile"]>(
    async (changes) => {
      if (!user) throw new Error("Please sign in again.");
      const next = await updateProfileRequest(user.email, changes);
      setUser(next);
      return next;
    },
    [user],
  );

  const logout = useCallback(async () => {
    await logoutRequest();
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, hydrated, login, register, updateProfile, logout }),
    [user, hydrated, login, register, updateProfile, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
