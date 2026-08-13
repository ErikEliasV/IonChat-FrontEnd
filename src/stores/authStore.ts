import { create } from "zustand";
import {
  authApi,
  getStoredRefreshToken,
  setAccessToken,
  setOnUnauthorized,
  setStoredRefreshToken,
  userApi,
} from "@/lib/api/client";
import type {
  LoginRequest,
  RegisterRequest,
  UserProfile,
  UserStatus,
} from "@/types";

interface AuthState {
  user: UserProfile | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;

  // Actions
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  initialize: () => Promise<boolean>;
  refreshSession: () => Promise<boolean>;
  setUser: (user: UserProfile | null) => void;
  updateStatus: (status: UserStatus) => Promise<void>;
  clearError: () => void;
}

let refreshTimer: NodeJS.Timeout | null = null;

function scheduleTokenRefresh(refreshFn: () => Promise<boolean>) {
  if (refreshTimer) clearTimeout(refreshTimer);
  // Refresh proactively every 10 minutes (assuming standard 15m JWT lifespan)
  refreshTimer = setTimeout(() => {
    refreshFn().catch(() => {});
  }, 10 * 60 * 1000);
}

export const useAuthStore = create<AuthState>((set, get) => {
  // Register unauthorized callback to clear state on token expiration
  if (typeof window !== "undefined") {
    setOnUnauthorized(() => {
      setAccessToken(null);
      setStoredRefreshToken(null);
      if (refreshTimer) clearTimeout(refreshTimer);
      set({
        user: null,
        accessToken: null,
        isAuthenticated: false,
        isLoading: false,
      });
    });
  }

  return {
    user: null,
    accessToken: null,
    isAuthenticated: false,
    isLoading: false,
    isInitialized: false,
    error: null,

    clearError: () => set({ error: null }),

    setUser: (user) => set({ user }),

    login: async (data: LoginRequest) => {
      set({ isLoading: true, error: null });
      try {
        const response = await authApi.login(data);
        if (response.accessToken) {
          setAccessToken(response.accessToken);
          if (response.refreshToken) {
            setStoredRefreshToken(response.refreshToken);
          }
          // Fetch user profile
          const profile = await userApi.getMyProfile();
          set({
            user: profile,
            accessToken: response.accessToken,
            isAuthenticated: true,
            isLoading: false,
          });
          scheduleTokenRefresh(get().refreshSession);
        }
      } catch (err: any) {
        set({
          error: err?.message || "Falha ao realizar login.",
          isLoading: false,
        });
        throw err;
      }
    },

    register: async (data: RegisterRequest) => {
      set({ isLoading: true, error: null });
      try {
        const response = await authApi.register(data);
        if (response.accessToken) {
          setAccessToken(response.accessToken);
          if (response.refreshToken) {
            setStoredRefreshToken(response.refreshToken);
          }
          // Fetch user profile
          const profile = await userApi.getMyProfile();
          set({
            user: profile,
            accessToken: response.accessToken,
            isAuthenticated: true,
            isLoading: false,
          });
          scheduleTokenRefresh(get().refreshSession);
        }
      } catch (err: any) {
        set({
          error: err?.message || "Falha ao registrar conta.",
          isLoading: false,
        });
        throw err;
      }
    },

    logout: async () => {
      const refreshToken = getStoredRefreshToken();
      if (refreshToken) {
        try {
          await authApi.logout({ refreshToken });
        } catch {
          // ignore logout network errors
        }
      }
      if (refreshTimer) clearTimeout(refreshTimer);
      setAccessToken(null);
      setStoredRefreshToken(null);
      set({
        user: null,
        accessToken: null,
        isAuthenticated: false,
        isLoading: false,
      });
    },

    refreshSession: async () => {
      const refreshToken = getStoredRefreshToken();
      if (!refreshToken) {
        set({ isInitialized: true, isAuthenticated: false, user: null });
        return false;
      }
      try {
        const response = await authApi.refresh({ refreshToken });
        if (response.accessToken) {
          setAccessToken(response.accessToken);
          if (response.refreshToken) {
            setStoredRefreshToken(response.refreshToken);
          }
          const profile = await userApi.getMyProfile();
          set({
            user: profile,
            accessToken: response.accessToken,
            isAuthenticated: true,
            isInitialized: true,
          });
          scheduleTokenRefresh(get().refreshSession);
          return true;
        }
      } catch {
        setAccessToken(null);
        setStoredRefreshToken(null);
        set({
          user: null,
          accessToken: null,
          isAuthenticated: false,
          isInitialized: true,
        });
      }
      return false;
    },

    initialize: async () => {
      if (get().isInitialized) return get().isAuthenticated;
      set({ isLoading: true });
      const success = await get().refreshSession();
      set({ isLoading: false, isInitialized: true });
      return success;
    },

    updateStatus: async (status: UserStatus) => {
      try {
        const updated = await userApi.updateMyStatus(status);
        set({ user: updated });
      } catch (err: any) {
        set({ error: err?.message || "Erro ao atualizar status" });
      }
    },
  };
});
