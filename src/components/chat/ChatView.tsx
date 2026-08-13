"use client";

import React, { useEffect } from "react";
import { useServerStore } from "@/stores/serverStore";
import { useChatStore } from "@/stores/chatStore";
import { wsManager } from "@/lib/websocket/stompClient";
import { MessageList } from "./MessageList";
import { MessageComposer } from "./MessageComposer";
import { Hash } from "lucide-react";
import type { Message } from "@/types";

export function ChatView() {
  const { currentChannel } = useServerStore();
  const { onIncomingMessage, onMessageEdited, onMessageDeleted } = useChatStore();

  const channelId = currentChannel?.id;

  // Real-time WebSocket subscriptions for the active channel
  useEffect(() => {
    if (!channelId) return;

    // Connect / activate STOMP
    wsManager.activate();

    // Subscribe to incoming channel messages
    const unsubscribeNew = wsManager.subscribe(
      `/topic/channels.${channelId}`,
      (payload: any) => {
        if (payload && payload.id) {
          onIncomingMessage(channelId, payload as Message);
        }
      }
    );

    // Subscribe to channel edits / deletions if separate topics
    const unsubscribeEdits = wsManager.subscribe(
      `/topic/channels.${channelId}.edits`,
      (payload: any) => {
        if (payload && payload.id) {
          onMessageEdited(channelId, payload as Message);
        }
      }
    );

    const unsubscribeDeletions = wsManager.subscribe(
      `/topic/channels.${channelId}.deletions`,
      (payload: any) => {
        if (payload && (payload.id || typeof payload === "string")) {
          const msgId = typeof payload === "string" ? payload : payload.id;
          onMessageDeleted(channelId, msgId);
        }
      }
    );

    return () => {
      unsubscribeNew();
      unsubscribeEdits();
      unsubscribeDeletions();
    };
  }, [channelId, onIncomingMessage, onMessageEdited, onMessageDeleted]);

  if (!currentChannel || !currentChannel.id) {
    return (
      <div className="flex h-full flex-col items-center justify-center text-zinc-500 select-none">
        <Hash className="mb-2 h-10 w-10 text-zinc-600" />
        <p className="text-sm font-medium">Nenhum canal de texto selecionado</p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-1 flex-col overflow-hidden bg-[#0e1118]">
      {/* Messages Scroll Area */}
      <MessageList channel={currentChannel} />

      {/* Message Composer */}
      <MessageComposer
        channelId={currentChannel.id}
        channelName={currentChannel.name || "canal"}
      />
    </div>
  );
}
