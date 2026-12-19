"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { CustomRoleSummary } from "@/types/journal";

export type UserRole = "user" | "admin";

export interface AuthUser {
  id: string;
  name: string;
  username: string;
  email: string;
  role: UserRole;
  status: string;
  avatar: string | null;
  bio: string | null;
  customRole?: CustomRoleSummary | null;
  permissions?: string[];
  canAccessAdmin?: boolean;
  createdAt: string;
  updatedAt: string;
}

export function hasPermission(
  user: AuthUser | null | undefined,
  perm: string
): boolean {
  if (!user) return false;
  if (user.role === "admin") return true;
  if (user.permissions?.includes(perm)) return true;
  if (user.customRole?.permissions?.includes(perm)) return true;
  return false;
}

export function canAccessAdminPanel(
  user: AuthUser | null | undefined
): boolean {
  if (!user) return false;
  if (user.role === "admin") return true;
  if (user.canAccessAdmin === true) return true;
  if ((user.permissions?.length ?? 0) > 0) return true;
  if ((user.customRole?.permissions?.length ?? 0) > 0) return true;
  return false;
}

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  setUser: (user: AuthUser | null) => void;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await apiFetch<{ user: AuthUser }>("/auth/me", { method: "GET" });
      setUser(res.data?.user ?? null);
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    apiFetch<{ user: AuthUser }>("/auth/me", { method: "GET" })
      .then((res) => {
        if (active) setUser(res.data?.user ?? null);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiFetch("/auth/logout", { method: "POST" }, false);
    } finally {
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, setUser, refreshUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
