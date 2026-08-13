"use client";

import React from "react";
import { useServerStore } from "@/stores/serverStore";
import { useUIStore } from "@/stores/uiStore";
import { Hash, Volume2, Users, Bell, Search, HelpCircle } from "lucide-react";

export function MainContentHeader() {
  const { currentServer, currentChannel } = useServerStore();
  const { activeTab, showMemberList, toggleMemberList } = useUIStore();

  const isFriends = activeTab === "friends" || !currentServer;

  return (
    <header className="flex h-12 w-full shrink-0 items-center justify-between px-4 bg-[#090a0f] border-b border-zinc-900 shadow-sm select-none z-10">
      {/* Left channel / tab info */}
      <div className="flex items-center gap-2 truncate">
        {isFriends ? (
          <div className="flex items-center gap-2 text-zinc-200">
            <Users className="h-5 w-5 text-zinc-400" />
            <span className="font-semibold text-sm">Amigos</span>
          </div>
        ) : currentChannel ? (
          <>
            <div className="flex items-center gap-2 text-zinc-200 truncate">
              {currentChannel.type === "VOICE" ? (
                <Volume2 className="h-5 w-5 text-zinc-400 shrink-0" />
              ) : (
                <Hash className="h-5 w-5 text-zinc-400 shrink-0" />
              )}
              <span className="font-semibold text-sm truncate">
                {currentChannel.name}
              </span>
            </div>

            {currentChannel.topic && (
              <>
                <div className="mx-2 h-4 w-[1px] bg-zinc-800" />
                <span className="hidden sm:inline truncate text-xs text-zinc-400 max-w-md">
                  {currentChannel.topic}
                </span>
              </>
            )}
          </>
        ) : (
          <span className="text-sm font-medium text-zinc-400">
            Selecione um canal
          </span>
        )}
      </div>

      {/* Right action icons */}
      <div className="flex items-center gap-1 text-zinc-400">
        {!isFriends && (
          <button
            onClick={toggleMemberList}
            className={`rounded-lg p-2 transition-colors ${
              showMemberList
                ? "text-zinc-100 bg-zinc-800/80"
                : "hover:bg-zinc-800/50 hover:text-zinc-200"
            }`}
            title="Alternar Lista de Membros"
          >
            <Users className="h-4 w-4" />
          </button>
        )}
      </div>
    </header>
  );
}
