import { describe, it, expect, beforeEach, vi } from "vitest";
import { useChatStore } from "@/stores/chatStore";
import { messageApi } from "@/lib/api/client";

vi.mock("@/lib/api/client", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api/client")>(
    "@/lib/api/client"
  );
  return {
    ...actual,
    messageApi: {
      getMessages: vi.fn(),
      sendMessage: vi.fn(),
      editMessage: vi.fn(),
      deleteMessage: vi.fn(),
    },
  };
});

describe("Chat Store & Real-time Flow", () => {
  const channelId = "channel-uuid-123";

  beforeEach(() => {
    vi.clearAllMocks();
    useChatStore.setState({
      messagesByChannel: {},
      isLoading: false,
      isLoadingMore: false,
      hasMoreByChannel: {},
      replyingToMessage: null,
      editingMessageId: null,
    });
  });

  it("should load messages for a channel and sort them chronologically", async () => {
    const mockMessages = [
      {
        id: "msg-2",
        channelId,
        authorId: "user-2",
        authorUsername: "alice",
        content: "Segunda mensagem",
        createdAt: "2026-08-13T12:05:00Z",
      },
      {
        id: "msg-1",
        channelId,
        authorId: "user-1",
        authorUsername: "bob",
        content: "Primeira mensagem",
        createdAt: "2026-08-13T12:00:00Z",
      },
    ];

    vi.mocked(messageApi.getMessages).mockResolvedValueOnce(mockMessages as any);

    await useChatStore.getState().loadMessages(channelId);

    const channelMessages = useChatStore.getState().messagesByChannel[channelId];
    expect(channelMessages).toBeDefined();
    expect(channelMessages.length).toBe(2);
    expect(channelMessages[0].id).toBe("msg-1"); // Oldest first
    expect(channelMessages[1].id).toBe("msg-2");
  });

  it("should send a message and add to local state", async () => {
    const newMessage = {
      id: "msg-3",
      channelId,
      authorId: "user-me",
      authorUsername: "erikelias",
      content: "Olá comunidade!",
      createdAt: "2026-08-13T12:10:00Z",
    };

    vi.mocked(messageApi.sendMessage).mockResolvedValueOnce(newMessage as any);

    await useChatStore.getState().sendMessage(channelId, "Olá comunidade!");

    const channelMessages = useChatStore.getState().messagesByChannel[channelId];
    expect(channelMessages.length).toBe(1);
    expect(channelMessages[0].content).toBe("Olá comunidade!");
  });

  it("should edit a message and update state", async () => {
    const initialMessage = {
      id: "msg-4",
      channelId,
      authorId: "user-me",
      authorUsername: "erikelias",
      content: "Texto original",
      edited: false,
    };

    const updatedMessage = {
      ...initialMessage,
      content: "Texto corrigido",
      edited: true,
    };

    useChatStore.setState({
      messagesByChannel: { [channelId]: [initialMessage as any] },
    });

    vi.mocked(messageApi.editMessage).mockResolvedValueOnce(updatedMessage as any);

    await useChatStore.getState().editMessage(channelId, "msg-4", "Texto corrigido");

    const channelMessages = useChatStore.getState().messagesByChannel[channelId];
    expect(channelMessages[0].content).toBe("Texto corrigido");
    expect(channelMessages[0].edited).toBe(true);
  });

  it("should delete a message and remove from state", async () => {
    const messageToDelete = {
      id: "msg-5",
      channelId,
      authorId: "user-me",
      authorUsername: "erikelias",
      content: "Para deletar",
    };

    useChatStore.setState({
      messagesByChannel: { [channelId]: [messageToDelete as any] },
    });

    vi.mocked(messageApi.deleteMessage).mockResolvedValueOnce(undefined as any);

    await useChatStore.getState().deleteMessage(channelId, "msg-5");

    const channelMessages = useChatStore.getState().messagesByChannel[channelId];
    expect(channelMessages.length).toBe(0);
  });
});
