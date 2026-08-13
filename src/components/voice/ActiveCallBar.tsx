"use client";

import React from "react";
import { useVoiceStore } from "@/stores/voiceStore";
import { useUIStore } from "@/stores/uiStore";
import { Activity, PhoneOff, Volume2 } from "lucide-react";

export function ActiveCallBar() {
  const { isConnected, activeChannelName, ping, leaveVoiceChannel } =
    useVoiceStore();
  const { setActiveTab } = useUIStore();

  if (!isConnected) return null;

  const pingColor =
    ping == null
      ? "text-zinc-500"
      : ping < 60
      ? "text-emerald-400"
      : ping < 150
      ? "text-amber-400"
      : "text-rose-400";

  return (
    <div className="flex items-center justify-between bg-[#08120e] px-3 py-2 border-t border-emerald-900/40 select-none">
      <button
        onClick={() => setActiveTab("voice")}
        className="flex flex-col text-left truncate flex-1 hover:opacity-80 transition-opacity"
      >
        <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
          <Volume2 className="h-3.5 w-3.5 shrink-0 animate-pulse" />
          <span>Voz Conectada</span>
        </div>
        <div className="flex items-center gap-2 text-[10px] text-zinc-400 truncate">
          <span className="truncate">{activeChannelName || "Canal de Voz"}</span>
          <div className="flex items-center gap-1 shrink-0">
            <Activity className={`h-2.5 w-2.5 ${pingColor}`} />
            <span>{ping != null ? `${ping}ms` : ""}</span>
          </div>
        </div>
      </button>

      <button
        onClick={leaveVoiceChannel}
        className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-500/20 hover:text-rose-400 transition-colors shrink-0"
        title="Desconectar"
      >
        <PhoneOff className="h-4 w-4" />
      </button>
    </div>
  );
}
