"use client";

import React from "react";
import { useServerStore } from "@/stores/serverStore";
import { Hash } from "lucide-react";

export function ChatView() {
  const { currentChannel } = useServerStore();

  if (!currentChannel) {
    return (
      <div className="flex h-full flex-col items-center justify-center text-zinc-500">
        <Hash className="mb-2 h-10 w-10 text-zinc-600" />
        <p className="text-sm">Nenhum canal selecionado</p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col justify-between p-4 text-zinc-300">
      <div className="flex items-center gap-2 border-b border-zinc-800 pb-2">
        <Hash className="h-6 w-6 text-zinc-400" />
        <h2 className="text-lg font-bold text-white">{currentChannel.name}</h2>
      </div>
      <div className="flex flex-1 items-center justify-center text-zinc-500 text-sm">
        Carregando mensagens...
      </div>
    </div>
  );
}
