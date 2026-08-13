import { describe, it, expect, beforeEach, vi } from "vitest";
import { useAuthStore } from "@/stores/authStore";
import { authApi, userApi } from "@/lib/api/client";

vi.mock("@/lib/api/client", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api/client")>(
    "@/lib/api/client"
  );
  return {
    ...actual,
    authApi: {
      login: vi.fn(),
      register: vi.fn(),
      refresh: vi.fn(),
      logout: vi.fn(),
    },
    userApi: {
      getMyProfile: vi.fn(),
      updateMyStatus: vi.fn(),
    },
  };
});

describe("Auth Store Flow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: false,
      isInitialized: false,
      error: null,
    });
  });

  it("should successfully log in and set user profile", async () => {
    const mockAuthResponse = {
      accessToken: "mock-access-token",
      refreshToken: "mock-refresh-token",
      userId: "user-123",
    };
    const mockProfile = {
      id: "user-123",
      username: "erikelias",
      displayName: "Erik Elias",
      status: "ONLINE" as const,
    };

    vi.mocked(authApi.login).mockResolvedValueOnce(mockAuthResponse);
    vi.mocked(userApi.getMyProfile).mockResolvedValueOnce(mockProfile as any);

    await useAuthStore.getState().login({
      username: "erikelias",
      password: "password123",
    });

    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(true);
    expect(state.accessToken).toBe("mock-access-token");
    expect(state.user?.username).toBe("erikelias");
  });

  it("should successfully register and store session", async () => {
    const mockAuthResponse = {
      accessToken: "mock-access-token-reg",
      refreshToken: "mock-refresh-token-reg",
      userId: "user-456",
    };
    const mockProfile = {
      id: "user-456",
      username: "novousuario",
      displayName: "Novo Usuario",
      status: "ONLINE" as const,
    };

    vi.mocked(authApi.register).mockResolvedValueOnce(mockAuthResponse);
    vi.mocked(userApi.getMyProfile).mockResolvedValueOnce(mockProfile as any);

    await useAuthStore.getState().register({
      username: "novousuario",
      email: "novo@ionchat.com",
      password: "password123",
    });

    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(true);
    expect(state.accessToken).toBe("mock-access-token-reg");
    expect(state.user?.id).toBe("user-456");
  });

  it("should clear state on logout", async () => {
    useAuthStore.setState({
      user: { id: "123", username: "user" } as any,
      accessToken: "token",
      isAuthenticated: true,
    });

    await useAuthStore.getState().logout();

    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(false);
    expect(state.user).toBeNull();
    expect(state.accessToken).toBeNull();
  });
});
