"use client";

import React, { useState } from "react";
import { UserAvatar } from "@/components/user/UserAvatar";
import { useAuthStore } from "@/stores/authStore";
import { useChatStore } from "@/stores/chatStore";
import { Edit2, Reply, Trash2, Check, X, CornerDownRight } from "lucide-react";
import type { Message } from "@/types";

interface MessageItemProps {
  message: Message;
  previousMessage?: Message;
  channelId: string;
  repliedMessage?: Message;
}

export function MessageItem({
  message,
  previousMessage,
  channelId,
  repliedMessage,
}: MessageItemProps) {
  const { user } = useAuthStore();
  const {
    editMessage,
    deleteMessage,
    setReplyingToMessage,
    editingMessageId,
    setEditingMessageId,
  } = useChatStore();

  const [editContent, setEditContent] = useState(message.content || "");
  const [isDeleting, setIsDeleting] = useState(false);

  const isAuthor = user?.id === message.authorId;
  const isEditing = editingMessageId === message.id;

  // Check if consecutive message from same author within 5 mins
  const isConsecutive =
    previousMessage &&
    previousMessage.authorId === message.authorId &&
    !message.replyToId &&
    new Date(message.createdAt || 0).getTime() -
      new Date(previousMessage.createdAt || 0).getTime() <
      5 * 60 * 1000;

  const formattedTime = new Date(message.createdAt || Date.now()).toLocaleTimeString(
    "pt-BR",
    { hour: "2-digit", minute: "2-digit" }
  );

  const formattedDate = new Date(message.createdAt || Date.now()).toLocaleDateString(
    "pt-BR",
    { day: "2-digit", month: "2-digit", year: "numeric" }
  );

  const handleStartEdit = () => {
    if (!message.id) return;
    setEditContent(message.content || "");
    setEditingMessageId(message.id);
  };

  const handleSaveEdit = async () => {
    if (!editContent.trim() || !message.id) return;
    try {
      await editMessage(channelId, message.id, editContent.trim());
    } catch {}
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSaveEdit();
    } else if (e.key === "Escape") {
      setEditingMessageId(null);
    }
  };

  const handleDelete = async () => {
    if (!message.id) return;
    if (confirm("Tem certeza que deseja excluir esta mensagem?")) {
      setIsDeleting(true);
      try {
        await deleteMessage(channelId, message.id);
      } finally {
        setIsDeleting(false);
      }
    }
  };

  return (
    <div
      className={`group relative flex w-full flex-col px-4 py-1 transition-colors hover:bg-zinc-800/30 ${
        isEditing ? "bg-zinc-800/40" : ""
      }`}
    >
      {/* Reply Reference Header */}
      {message.replyToId && (
        <div className="mb-1 flex items-center gap-1.5 pl-8 text-xs text-zinc-400">
          <CornerDownRight className="h-3 w-3 text-zinc-500 shrink-0" />
          <span className="font-semibold text-ion-400">
            @{repliedMessage?.authorUsername || "usuário"}
          </span>
          <span className="truncate max-w-sm text-zinc-400">
            {repliedMessage?.content || "Mensagem original"}
          </span>
        </div>
      )}

      {/* Main Row */}
      <div className="flex w-full items-start gap-3.5">
        {/* Avatar or compact timestamp */}
        {!isConsecutive ? (
          <UserAvatar
            name={message.authorUsername}
            size="md"
            showStatus={false}
            className="mt-0.5 shrink-0"
          />
        ) : (
          <div className="w-10 shrink-0 text-center">
            <span className="text-[10px] text-zinc-500 opacity-0 group-hover:opacity-100 transition-opacity">
              {formattedTime}
            </span>
          </div>
        )}

        {/* Content & Author Info */}
        <div className="flex flex-1 flex-col truncate">
          {!isConsecutive && (
            <div className="flex items-baseline gap-2">
              <span className="font-semibold text-sm text-zinc-100">
                {message.authorUsername || "Usuário"}
              </span>
              <span className="text-[11px] text-zinc-500">
                {formattedDate} às {formattedTime}
              </span>
            </div>
          )}

          {isEditing ? (
            <div className="mt-1 flex flex-col gap-1.5">
              <input
                type="text"
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                onKeyDown={handleKeyDown}
                autoFocus
                className="w-full rounded-md border border-ion-500/60 bg-zinc-900 px-3 py-1.5 text-sm text-zinc-100 focus:outline-none"
              />
              <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                <span>
                  escape para <button onClick={() => setEditingMessageId(null)} className="text-ion-400 hover:underline">cancelar</button>
                </span>
                <span>•</span>
                <span>
                  enter para <button onClick={handleSaveEdit} className="text-ion-400 hover:underline">salvar</button>
                </span>
              </div>
            </div>
          ) : (
            <p className="text-sm text-zinc-200 break-words whitespace-pre-wrap leading-relaxed">
              {message.content}
              {message.edited && (
                <span className="ml-1.5 text-[10px] text-zinc-500 font-normal select-none">
                  (editado)
                </span>
              )}
            </p>
          )}
        </div>
      </div>

      {/* Floating Action Bar */}
      {!isEditing && (
        <div className="absolute right-4 -top-3 hidden group-hover:flex items-center rounded-lg border border-zinc-700/80 bg-[#141722] p-0.5 shadow-md shadow-black/40 z-10">
          <button
            onClick={() => setReplyingToMessage(message)}
            className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-700/60 hover:text-zinc-100 transition-colors"
            title="Responder"
          >
            <Reply className="h-3.5 w-3.5" />
          </button>

          {isAuthor && (
            <button
              onClick={handleStartEdit}
              className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-700/60 hover:text-zinc-100 transition-colors"
              title="Editar"
            >
              <Edit2 className="h-3.5 w-3.5" />
            </button>
          )}

          {isAuthor && (
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className="rounded-md p-1.5 text-rose-400 hover:bg-rose-500/20 hover:text-rose-300 transition-colors disabled:opacity-50"
              title="Excluir"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
