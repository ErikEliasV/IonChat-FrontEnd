import { create } from "zustand";
import { channelApi, roleApi, serverApi } from "@/lib/api/client";
import { Permissions } from "@/lib/permissions";
import { useAuthStore } from "./authStore";
import type {
  Category,
  Channel,
  Role,
  Server,
  ServerMember,
} from "@/types";

interface ServerState {
  servers: Server[];
  currentServerId: string | null;
  currentServer: Server | null;
  channels: Channel[];
  categories: Category[];
  currentChannelId: string | null;
  currentChannel: Channel | null;
  members: ServerMember[];
  roles: Role[];
  userPermissions: bigint;
  onlineUserIds: Set<string>;
  isLoadingServers: boolean;
  isLoadingChannels: boolean;

  // Actions
  loadMyServers: () => Promise<void>;
  selectServer: (serverId: string | null) => Promise<void>;
  selectChannel: (channelId: string | null) => void;
  refreshChannels: () => Promise<void>;
  refreshCategories: () => Promise<void>;
  refreshMembers: () => Promise<void>;
  refreshRoles: () => Promise<void>;
  setUserPresence: (userId: string, isOnline: boolean) => void;
  setBulkPresence: (userIds: string[]) => void;
}

export const useServerStore = create<ServerState>((set, get) => ({
  servers: [],
  currentServerId: null,
  currentServer: null,
  channels: [],
  categories: [],
  currentChannelId: null,
  currentChannel: null,
  members: [],
  roles: [],
  userPermissions: 0n,
  onlineUserIds: new Set<string>(),
  isLoadingServers: false,
  isLoadingChannels: false,

  loadMyServers: async () => {
    set({ isLoadingServers: true });
    try {
      const servers = await serverApi.getMyServers();
      set({ servers, isLoadingServers: false });
    } catch {
      set({ isLoadingServers: false });
    }
  },

  selectServer: async (serverId: string | null) => {
    if (!serverId || serverId === "@me") {
      set({
        currentServerId: null,
        currentServer: null,
        channels: [],
        categories: [],
        currentChannelId: null,
        currentChannel: null,
        members: [],
        roles: [],
        userPermissions: 0n,
      });
      return;
    }

    set({
      currentServerId: serverId,
      isLoadingChannels: true,
    });

    try {
      const [server, channels, categories, members, roles] = await Promise.all([
        serverApi.getServer(serverId),
        channelApi.getChannels(serverId),
        channelApi.getCategories(serverId),
        serverApi.getMembers(serverId),
        roleApi.getRoles(serverId),
      ]);

      // Calculate permissions
      const currentUser = useAuthStore.getState().user;
      let userPerms = 0n;
      if (currentUser && server.ownerId === currentUser.id) {
        userPerms = Permissions.ADMINISTRATOR;
      }

      // Auto-select first text channel if available
      const sortedChannels = [...channels].sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
      const firstTextChannel = sortedChannels.find((ch) => ch.type === "TEXT") || sortedChannels[0] || null;

      set({
        currentServer: server,
        channels: sortedChannels,
        categories: [...categories].sort((a, b) => (a.position ?? 0) - (b.position ?? 0)),
        members,
        roles: [...roles].sort((a, b) => (b.position ?? 0) - (a.position ?? 0)),
        currentChannelId: firstTextChannel?.id || null,
        currentChannel: firstTextChannel,
        userPermissions: userPerms,
        isLoadingChannels: false,
      });
    } catch {
      set({ isLoadingChannels: false });
    }
  },

  selectChannel: (channelId: string | null) => {
    const channel = get().channels.find((c) => c.id === channelId) || null;
    set({
      currentChannelId: channelId,
      currentChannel: channel,
    });
  },

  refreshChannels: async () => {
    const serverId = get().currentServerId;
    if (!serverId) return;
    try {
      const channels = await channelApi.getChannels(serverId);
      const sorted = [...channels].sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
      set({ channels: sorted });
    } catch {}
  },

  refreshCategories: async () => {
    const serverId = get().currentServerId;
    if (!serverId) return;
    try {
      const categories = await channelApi.getCategories(serverId);
      const sorted = [...categories].sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
      set({ categories: sorted });
    } catch {}
  },

  refreshMembers: async () => {
    const serverId = get().currentServerId;
    if (!serverId) return;
    try {
      const members = await serverApi.getMembers(serverId);
      set({ members });
    } catch {}
  },

  refreshRoles: async () => {
    const serverId = get().currentServerId;
    if (!serverId) return;
    try {
      const roles = await roleApi.getRoles(serverId);
      set({ roles: [...roles].sort((a, b) => (b.position ?? 0) - (a.position ?? 0)) });
    } catch {}
  },

  setUserPresence: (userId: string, isOnline: boolean) => {
    set((state) => {
      const newSet = new Set(state.onlineUserIds);
      if (isOnline) {
        newSet.add(userId);
      } else {
        newSet.delete(userId);
      }
      return { onlineUserIds: newSet };
    });
  },

  setBulkPresence: (userIds: string[]) => {
    set({ onlineUserIds: new Set(userIds) });
  },
}));
