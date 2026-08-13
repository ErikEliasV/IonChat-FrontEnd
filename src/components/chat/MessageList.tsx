"use client";

import React, { useEffect, useRef } from "react";
import { useChatStore } from "@/stores/chatStore";
import { MessageItem } from "./MessageItem";
import { Hash, Loader2 } from "lucide-react";
import type { Channel } from "@/types";

interface MessageListProps {
  channel: Channel;
}

export function MessageList({ channel }: MessageListProps) {
  const {
    messagesByChannel,
    loadMessages,
    loadMoreMessages,
    isLoading,
    isLoadingMore,
    hasMoreByChannel,
  } = useChatStore();

  const channelId = channel.id || "";
  const messages = channelId ? messagesByChannel[channelId] || [] : [];
  const hasMore = channelId ? hasMoreByChannel[channelId] ?? false : false;

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const topObserverRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const prevHeightRef = useRef<number>(0);

  // Initial load
  useEffect(() => {
    if (channelId) {
      loadMessages(channelId);
    }
  }, [channelId, loadMessages]);

  // Scroll to bottom on initial load
  useEffect(() => {
    if (!isLoading && messages.length > 0) {
      bottomRef.current?.scrollIntoView({ behavior: "instant" });
    }
  }, [channelId, isLoading]);

  // Infinite scroll up observer
  useEffect(() => {
    if (!channelId) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoadingMore && !isLoading) {
          if (scrollContainerRef.current) {
            prevHeightRef.current = scrollContainerRef.current.scrollHeight;
          }
          loadMoreMessages(channelId).then(() => {
            // Restore scroll position after prepending older messages
            if (scrollContainerRef.current) {
              const newHeight = scrollContainerRef.current.scrollHeight;
              scrollContainerRef.current.scrollTop +=
                newHeight - prevHeightRef.current;
            }
          });
        }
      },
      { threshold: 0.5 }
    );

    const currentRef = topObserverRef.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) observer.unobserve(currentRef);
    };
  }, [channelId, hasMore, isLoadingMore, isLoading, loadMoreMessages]);

  // Map messages by ID for fast reply lookups
  const messageMap = new Map(messages.map((m) => [m.id, m]));

  if (isLoading && messages.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center text-zinc-500">
        <Loader2 className="h-6 w-6 animate-spin text-ion-500" />
      </div>
    );
  }

  return (
    <div
      ref={scrollContainerRef}
      className="flex flex-1 flex-col overflow-y-auto pt-4 space-y-1"
    >
      {/* Top Trigger for Infinite Scroll */}
      <div ref={topObserverRef} className="h-4 w-full text-center">
        {isLoadingMore && (
          <Loader2 className="inline-block h-4 w-4 animate-spin text-zinc-500" />
        )}
      </div>

      {/* Beginning of Channel Header */}
      {!hasMore && (
        <div className="px-4 pt-6 pb-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-zinc-800/80 mb-3">
            <Hash className="h-9 w-9 text-zinc-300" />
          </div>
          <h1 className="text-2xl font-bold text-white">
            Bem-vindo ao canal #{channel.name}!
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            {channel.topic ||
              `Este é o início do canal #${channel.name}. Comece uma conversa!`}
          </p>
          <div className="mt-4 h-[1px] w-full bg-zinc-800/80" />
        </div>
      )}

      {/* Message List */}
      <div className="flex-1 space-y-0.5">
        {messages.map((message, index) => {
          const prevMsg = index > 0 ? messages[index - 1] : undefined;
          const repliedMsg = message.replyToId
            ? messageMap.get(message.replyToId)
            : undefined;

          return (
            <MessageItem
              key={message.id}
              message={message}
              previousMessage={prevMsg}
              channelId={channelId}
              repliedMessage={repliedMsg}
            />
          );
        })}
      </div>

      <div ref={bottomRef} className="h-2" />
    </div>
  );
}
