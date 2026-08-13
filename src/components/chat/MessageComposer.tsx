"use client";

import React, { useState, useRef, useEffect } from "react";
import { useChatStore } from "@/stores/chatStore";
import { Send, X, CornerDownRight, Smile, Paperclip } from "lucide-react";

interface MessageComposerProps {
  channelId: string;
  channelName: string;
}

export function MessageComposer({ channelId, channelName }: MessageComposerProps) {
  const { sendMessage, replyingToMessage, setReplyingToMessage } = useChatStore();
  const [content, setContent] = useState("");
  const [isSending, setIsSending] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [channelId, replyingToMessage]);

  const handleSend = async () => {
    if (!content.trim() || isSending) return;
    const text = content.trim();
    const replyId = replyingToMessage?.id;
    setContent("");
    setIsSending(true);

    try {
      await sendMessage(channelId, text, replyId);
    } catch (err) {
      // Revert if send failed
      setContent(text);
    } finally {
      setIsSending(false);
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    // Auto-expand up to 160px
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        160
      )}px`;
    }
  };

  return (
    <div className="px-4 pb-4 select-none">
      {/* Replying To Banner */}
      {replyingToMessage && (
        <div className="flex items-center justify-between rounded-t-xl bg-[#141722] px-3.5 py-1.5 text-xs text-zinc-300 border-t border-x border-zinc-800">
          <div className="flex items-center gap-1.5 truncate">
            <CornerDownRight className="h-3.5 w-3.5 text-ion-400 shrink-0" />
            <span>Respondendo a</span>
            <span className="font-semibold text-ion-400">
              @{replyingToMessage.authorUsername}
            </span>
            <span className="truncate text-zinc-500 max-w-xs">
              {replyingToMessage.content}
            </span>
          </div>
          <button
            onClick={() => setReplyingToMessage(null)}
            className="rounded-full p-0.5 text-zinc-400 hover:bg-zinc-700/60 hover:text-white"
            title="Cancelar resposta"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Composer Input Box */}
      <div
        className={`flex items-end gap-2 bg-[#12151f] p-2.5 shadow-inner border border-zinc-800 focus-within:border-ion-500/60 ${
          replyingToMessage ? "rounded-b-xl" : "rounded-xl"
        }`}
      >
        <textarea
          ref={textareaRef}
          value={content}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          placeholder={`Conversar em #${channelName}`}
          rows={1}
          maxLength={4000}
          className="flex-1 resize-none bg-transparent px-2 py-1 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none max-h-40 overflow-y-auto"
        />

        <div className="flex items-center gap-1 pb-0.5 text-zinc-400">
          <button
            type="button"
            onClick={handleSend}
            disabled={!content.trim() || isSending}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all ${
              content.trim() && !isSending
                ? "bg-ion-600 text-white shadow-md shadow-ion-600/30 hover:bg-ion-500"
                : "text-zinc-600 opacity-40 cursor-not-allowed"
            }`}
            title="Enviar mensagem (Enter)"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
