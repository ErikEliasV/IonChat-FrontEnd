import { create } from "zustand";
import { messageApi } from "@/lib/api/client";
import type { Message } from "@/types";

interface ChatState {
  messagesByChannel: Record<string, Message[]>;
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMoreByChannel: Record<string, boolean>;
  replyingToMessage: Message | null;
  editingMessageId: string | null;

  // Actions
  loadMessages: (channelId: string, reset?: boolean) => Promise<void>;
  loadMoreMessages: (channelId: string) => Promise<void>;
  sendMessage: (channelId: string, content: string, replyToId?: string) => Promise<Message>;
  editMessage: (channelId: string, messageId: string, content: string) => Promise<void>;
  deleteMessage: (channelId: string, messageId: string) => Promise<void>;

  // Real-time WS helpers
  onIncomingMessage: (channelId: string, message: Message) => void;
  onMessageEdited: (channelId: string, message: Message) => void;
  onMessageDeleted: (channelId: string, messageId: string) => void;

  setReplyingToMessage: (message: Message | null) => void;
  setEditingMessageId: (id: string | null) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  messagesByChannel: {},
  isLoading: false,
  isLoadingMore: false,
  hasMoreByChannel: {},
  replyingToMessage: null,
  editingMessageId: null,

  setReplyingToMessage: (message) => set({ replyingToMessage: message }),
  setEditingMessageId: (id) => set({ editingMessageId: id }),

  loadMessages: async (channelId: string, reset = false) => {
    if (!reset && get().messagesByChannel[channelId]) {
      return;
    }
    set({ isLoading: true });
    try {
      const messages = await messageApi.getMessages(channelId, undefined, 50);
      // Sort oldest to newest for chat rendering
      const sorted = [...messages].sort(
        (a, b) =>
          new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime()
      );
      set((state) => ({
        messagesByChannel: {
          ...state.messagesByChannel,
          [channelId]: sorted,
        },
        hasMoreByChannel: {
          ...state.hasMoreByChannel,
          [channelId]: messages.length >= 50,
        },
        isLoading: false,
      }));
    } catch {
      set({ isLoading: false });
    }
  },

  loadMoreMessages: async (channelId: string) => {
    const currentList = get().messagesByChannel[channelId] || [];
    if (currentList.length === 0 || get().isLoadingMore || !get().hasMoreByChannel[channelId]) {
      return;
    }

    const oldestMessage = currentList[0];
    if (!oldestMessage?.id) return;

    set({ isLoadingMore: true });
    try {
      const olderMessages = await messageApi.getMessages(
        channelId,
        oldestMessage.id,
        50
      );

      if (olderMessages.length === 0) {
        set((state) => ({
          hasMoreByChannel: { ...state.hasMoreByChannel, [channelId]: false },
          isLoadingMore: false,
        }));
        return;
      }

      const sortedOlder = [...olderMessages].sort(
        (a, b) =>
          new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime()
      );

      // Merge avoiding duplicates
      const existingIds = new Set(currentList.map((m) => m.id));
      const filteredOlder = sortedOlder.filter((m) => !existingIds.has(m.id));

      set((state) => ({
        messagesByChannel: {
          ...state.messagesByChannel,
          [channelId]: [...filteredOlder, ...currentList],
        },
        hasMoreByChannel: {
          ...state.hasMoreByChannel,
          [channelId]: olderMessages.length >= 50,
        },
        isLoadingMore: false,
      }));
    } catch {
      set({ isLoadingMore: false });
    }
  },

  sendMessage: async (channelId: string, content: string, replyToId?: string) => {
    try {
      const message = await messageApi.sendMessage(channelId, {
        content,
        replyToId,
      });
      get().onIncomingMessage(channelId, message);
      set({ replyingToMessage: null });
      return message;
    } catch (err) {
      throw err;
    }
  },

  editMessage: async (channelId: string, messageId: string, content: string) => {
    try {
      const updated = await messageApi.editMessage(channelId, messageId, {
        content,
      });
      get().onMessageEdited(channelId, updated);
      set({ editingMessageId: null });
    } catch (err) {
      throw err;
    }
  },

  deleteMessage: async (channelId: string, messageId: string) => {
    try {
      await messageApi.deleteMessage(channelId, messageId);
      get().onMessageDeleted(channelId, messageId);
    } catch (err) {
      throw err;
    }
  },

  onIncomingMessage: (channelId: string, message: Message) => {
    set((state) => {
      const list = state.messagesByChannel[channelId] || [];
      if (list.some((m) => m.id === message.id)) {
        return state;
      }
      return {
        messagesByChannel: {
          ...state.messagesByChannel,
          [channelId]: [...list, message],
        },
      };
    });
  },

  onMessageEdited: (channelId: string, message: Message) => {
    set((state) => {
      const list = state.messagesByChannel[channelId] || [];
      const updated = list.map((m) => (m.id === message.id ? message : m));
      return {
        messagesByChannel: {
          ...state.messagesByChannel,
          [channelId]: updated,
        },
      };
    });
  },

  onMessageDeleted: (channelId: string, messageId: string) => {
    set((state) => {
      const list = state.messagesByChannel[channelId] || [];
      const filtered = list.filter((m) => m.id !== messageId);
      return {
        messagesByChannel: {
          ...state.messagesByChannel,
          [channelId]: filtered,
        },
      };
    });
  },
}));
