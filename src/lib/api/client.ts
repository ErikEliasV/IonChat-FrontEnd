import type {
  AuthResponse,
  BanRequest,
  Category,
  Channel,
  CreateCategoryRequest,
  CreateChannelRequest,
  CreateInviteRequest,
  CreateRoleRequest,
  CreateServerRequest,
  EditMessageRequest,
  Friendship,
  Invite,
  LoginRequest,
  Message,
  RefreshTokenRequest,
  RegisterRequest,
  Role,
  SendMessageRequest,
  Server,
  ServerMember,
  UpdateProfileRequest,
  UpdateServerRequest,
  UpdateStatusRequest,
  UserProfile,
  UserStatus,
  VoiceToken,
} from "@/types";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

// In-memory access token storage
let currentAccessToken: string | null = null;
let refreshPromise: Promise<string | null> | null = null;
let onUnauthorizedCallback: (() => void) | null = null;

export function setAccessToken(token: string | null) {
  currentAccessToken = token;
}

export function getAccessToken(): string | null {
  return currentAccessToken;
}

export function setOnUnauthorized(cb: () => void) {
  onUnauthorizedCallback = cb;
}

export function getStoredRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("ionchat_refresh_token");
}

export function setStoredRefreshToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) {
    localStorage.setItem("ionchat_refresh_token", token);
  } else {
    localStorage.removeItem("ionchat_refresh_token");
  }
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: any;
  params?: Record<string, string | number | boolean | undefined | null>;
  skipAuth?: boolean;
}

/**
 * Core HTTP client with Bearer auth injection and automatic token refresh
 */
export async function apiRequest<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { body, params, skipAuth = false, headers = {}, ...customConfig } = options;

  let url = `${BASE_URL}${endpoint}`;
  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.append(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
  }

  const reqHeaders: Record<string, string> = {
    Accept: "application/json, text/plain, */*",
    ...(headers as Record<string, string>),
  };

  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  if (body && !isFormData && !reqHeaders["Content-Type"]) {
    reqHeaders["Content-Type"] = "application/json";
  }

  if (!skipAuth && currentAccessToken) {
    reqHeaders["Authorization"] = `Bearer ${currentAccessToken}`;
  }

  const config: RequestInit = {
    ...customConfig,
    headers: reqHeaders,
    body: isFormData ? body : body ? JSON.stringify(body) : undefined,
  };

  let response = await fetch(url, config);

  // Handle 401 Unauthorized -> Attempt auto token refresh
  if (response.status === 401 && !skipAuth && !endpoint.includes("/api/v1/auth/")) {
    const refreshToken = getStoredRefreshToken();
    if (refreshToken) {
      if (!refreshPromise) {
        refreshPromise = (async () => {
          try {
            const refreshRes = await fetch(`${BASE_URL}/api/v1/auth/refresh`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ refreshToken } as RefreshTokenRequest),
            });
            if (refreshRes.ok) {
              const authData: AuthResponse = await refreshRes.json();
              if (authData.accessToken) {
                setAccessToken(authData.accessToken);
                if (authData.refreshToken) {
                  setStoredRefreshToken(authData.refreshToken);
                }
                return authData.accessToken;
              }
            }
          } catch {
            // refresh failed
          } finally {
            refreshPromise = null;
          }
          setAccessToken(null);
          setStoredRefreshToken(null);
          if (onUnauthorizedCallback) onUnauthorizedCallback();
          return null;
        })();
      }

      const newAccessToken = await refreshPromise;
      if (newAccessToken) {
        reqHeaders["Authorization"] = `Bearer ${newAccessToken}`;
        response = await fetch(url, {
          ...config,
          headers: reqHeaders,
        });
      }
    } else {
      setAccessToken(null);
      if (onUnauthorizedCallback) onUnauthorizedCallback();
    }
  }

  if (!response.ok) {
    let errorMessage = `HTTP Error ${response.status}: ${response.statusText}`;
    try {
      const errorJson = await response.json();
      if (errorJson.message) errorMessage = errorJson.message;
      else if (errorJson.error) errorMessage = errorJson.error;
    } catch {
      try {
        const errorText = await response.text();
        if (errorText) errorMessage = errorText;
      } catch {}
    }
    throw new Error(errorMessage);
  }

  // Handle 204 No Content or empty bodies
  if (response.status === 204) {
    return {} as T;
  }

  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    return response.json() as Promise<T>;
  }

  return response.text() as unknown as Promise<T>;
}

// -------------------------------------------------------------
// Typed API Services
// -------------------------------------------------------------

export const authApi = {
  login: (data: LoginRequest) =>
    apiRequest<AuthResponse>("/api/v1/auth/login", {
      method: "POST",
      body: data,
      skipAuth: true,
    }),

  register: (data: RegisterRequest) =>
    apiRequest<AuthResponse>("/api/v1/auth/register", {
      method: "POST",
      body: data,
      skipAuth: true,
    }),

  refresh: (data: RefreshTokenRequest) =>
    apiRequest<AuthResponse>("/api/v1/auth/refresh", {
      method: "POST",
      body: data,
      skipAuth: true,
    }),

  logout: (data: RefreshTokenRequest) =>
    apiRequest<void>("/api/v1/auth/logout", {
      method: "POST",
      body: data,
    }),
};

export const userApi = {
  getMyProfile: () => apiRequest<UserProfile>("/api/v1/users/me"),

  updateMyProfile: (data: UpdateProfileRequest) =>
    apiRequest<UserProfile>("/api/v1/users/me", {
      method: "PUT",
      body: data,
    }),

  updateMyStatus: (status: UserStatus) =>
    apiRequest<UserProfile>("/api/v1/users/me/status", {
      method: "PATCH",
      body: { status } as UpdateStatusRequest,
    }),

  uploadAvatar: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiRequest<UserProfile>("/api/v1/users/me/avatar", {
      method: "POST",
      body: formData,
    });
  },

  uploadBanner: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiRequest<UserProfile>("/api/v1/users/me/banner", {
      method: "POST",
      body: formData,
    });
  },

  getUserProfile: (userId: string) =>
    apiRequest<UserProfile>(`/api/v1/users/${userId}`),
};

export const serverApi = {
  getMyServers: () => apiRequest<Server[]>("/api/v1/users/me/servers"),

  getServer: (id: string) => apiRequest<Server>(`/api/v1/servers/${id}`),

  createServer: (data: CreateServerRequest) =>
    apiRequest<Server>("/api/v1/servers", {
      method: "POST",
      body: data,
    }),

  updateServer: (id: string, data: UpdateServerRequest) =>
    apiRequest<Server>(`/api/v1/servers/${id}`, {
      method: "PUT",
      body: data,
    }),

  deleteServer: (id: string) =>
    apiRequest<void>(`/api/v1/servers/${id}`, {
      method: "DELETE",
    }),

  leaveServer: (id: string) =>
    apiRequest<void>(`/api/v1/servers/${id}/leave`, {
      method: "POST",
    }),

  getMembers: (id: string) =>
    apiRequest<ServerMember[]>(`/api/v1/servers/${id}/members`),

  kickMember: (serverId: string, userId: string) =>
    apiRequest<void>(`/api/v1/servers/${serverId}/kick/${userId}`, {
      method: "POST",
    }),

  banMember: (serverId: string, userId: string, reason?: string) =>
    apiRequest<void>(`/api/v1/servers/${serverId}/ban/${userId}`, {
      method: "POST",
      body: { reason } as BanRequest,
    }),

  unbanMember: (serverId: string, userId: string) =>
    apiRequest<void>(`/api/v1/servers/${serverId}/ban/${userId}`, {
      method: "DELETE",
    }),

  createInvite: (serverId: string, data?: CreateInviteRequest) =>
    apiRequest<Invite>(`/api/v1/servers/${serverId}/invites`, {
      method: "POST",
      body: data || {},
    }),

  joinViaInvite: (code: string) =>
    apiRequest<Server>(`/api/v1/invites/${code}/join`, {
      method: "POST",
    }),
};

export const channelApi = {
  getChannels: (serverId: string) =>
    apiRequest<Channel[]>(`/api/v1/servers/${serverId}/channels`),

  createChannel: (serverId: string, data: CreateChannelRequest) =>
    apiRequest<Channel>(`/api/v1/servers/${serverId}/channels`, {
      method: "POST",
      body: data,
    }),

  updateChannel: (serverId: string, channelId: string, data: CreateChannelRequest) =>
    apiRequest<Channel>(`/api/v1/servers/${serverId}/channels/${channelId}`, {
      method: "PUT",
      body: data,
    }),

  deleteChannel: (serverId: string, channelId: string) =>
    apiRequest<void>(`/api/v1/servers/${serverId}/channels/${channelId}`, {
      method: "DELETE",
    }),

  getCategories: (serverId: string) =>
    apiRequest<Category[]>(`/api/v1/servers/${serverId}/categories`),

  createCategory: (serverId: string, data: CreateCategoryRequest) =>
    apiRequest<Category>(`/api/v1/servers/${serverId}/categories`, {
      method: "POST",
      body: data,
    }),

  updateCategory: (serverId: string, catId: string, data: CreateCategoryRequest) =>
    apiRequest<Category>(`/api/v1/servers/${serverId}/categories/${catId}`, {
      method: "PUT",
      body: data,
    }),

  deleteCategory: (serverId: string, catId: string) =>
    apiRequest<void>(`/api/v1/servers/${serverId}/categories/${catId}`, {
      method: "DELETE",
    }),

  joinVoiceChannel: (channelId: string) =>
    apiRequest<void>(`/api/v1/channels/${channelId}/join`, {
      method: "POST",
    }),

  leaveVoiceChannel: (channelId: string) =>
    apiRequest<void>(`/api/v1/channels/${channelId}/leave`, {
      method: "POST",
    }),

  moveUser: (channelId: string, userId: string) =>
    apiRequest<void>(`/api/v1/channels/${channelId}/move/${userId}`, {
      method: "POST",
    }),
};

export const messageApi = {
  getMessages: (channelId: string, before?: string, limit = 50) =>
    apiRequest<Message[]>(`/api/v1/channels/${channelId}/messages`, {
      params: { before, limit },
    }),

  sendMessage: (channelId: string, data: SendMessageRequest) =>
    apiRequest<Message>(`/api/v1/channels/${channelId}/messages`, {
      method: "POST",
      body: data,
    }),

  editMessage: (channelId: string, messageId: string, data: EditMessageRequest) =>
    apiRequest<Message>(`/api/v1/channels/${channelId}/messages/${messageId}`, {
      method: "PUT",
      body: data,
    }),

  deleteMessage: (channelId: string, messageId: string) =>
    apiRequest<void>(`/api/v1/channels/${channelId}/messages/${messageId}`, {
      method: "DELETE",
    }),
};

export const roleApi = {
  getRoles: (serverId: string) =>
    apiRequest<Role[]>(`/api/v1/servers/${serverId}/roles`),

  createRole: (serverId: string, data: CreateRoleRequest) =>
    apiRequest<Role>(`/api/v1/servers/${serverId}/roles`, {
      method: "POST",
      body: data,
    }),

  updateRole: (serverId: string, roleId: string, data: CreateRoleRequest) =>
    apiRequest<Role>(`/api/v1/servers/${serverId}/roles/${roleId}`, {
      method: "PUT",
      body: data,
    }),

  deleteRole: (serverId: string, roleId: string) =>
    apiRequest<void>(`/api/v1/servers/${serverId}/roles/${roleId}`, {
      method: "DELETE",
    }),

  assignRole: (serverId: string, roleId: string, userId: string) =>
    apiRequest<void>(`/api/v1/servers/${serverId}/roles/${roleId}/members/${userId}`, {
      method: "POST",
    }),

  removeRole: (serverId: string, roleId: string, userId: string) =>
    apiRequest<void>(`/api/v1/servers/${serverId}/roles/${roleId}/members/${userId}`, {
      method: "DELETE",
    }),
};

export const friendApi = {
  getFriends: () => apiRequest<Friendship[]>("/api/v1/friends"),

  getPendingSent: () => apiRequest<Friendship[]>("/api/v1/friends/pending/sent"),

  getPendingReceived: () =>
    apiRequest<Friendship[]>("/api/v1/friends/pending/received"),

  sendRequest: (userId: string) =>
    apiRequest<Friendship>(`/api/v1/friends/request/${userId}`, {
      method: "POST",
    }),

  acceptRequest: (friendshipId: string) =>
    apiRequest<Friendship>(`/api/v1/friends/accept/${friendshipId}`, {
      method: "POST",
    }),

  declineRequest: (friendshipId: string) =>
    apiRequest<void>(`/api/v1/friends/decline/${friendshipId}`, {
      method: "POST",
    }),

  cancelRequest: (friendshipId: string) =>
    apiRequest<void>(`/api/v1/friends/cancel/${friendshipId}`, {
      method: "DELETE",
    }),

  blockUser: (userId: string) =>
    apiRequest<void>(`/api/v1/friends/block/${userId}`, {
      method: "POST",
    }),

  unblockUser: (userId: string) =>
    apiRequest<void>(`/api/v1/friends/unblock/${userId}`, {
      method: "DELETE",
    }),
};

export const voiceApi = {
  getVoiceToken: (channelId: string) =>
    apiRequest<VoiceToken>(`/api/v1/voice/token/${channelId}`, {
      method: "POST",
    }),
};
