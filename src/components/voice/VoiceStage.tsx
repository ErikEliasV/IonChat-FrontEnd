"use client";

import React, { useEffect } from "react";
import { useServerStore } from "@/stores/serverStore";
import { useVoiceStore } from "@/stores/voiceStore";
import { useAuthStore } from "@/stores/authStore";
import { ParticipantTile } from "./ParticipantTile";
import { VoiceControlBar } from "./VoiceControlBar";
import { Volume2, Loader2, PhoneCall, AlertCircle, ArrowRightLeft } from "lucide-react";

export function VoiceStage() {
  const { currentChannel, channels, userPermissions, currentServer } = useServerStore();
  const { user } = useAuthStore();
  const {
    activeChannelId,
    isConnected,
    isConnecting,
    participants,
    joinVoiceChannel,
  } = useVoiceStore();

  const isCurrentChannelActive =
    currentChannel && activeChannelId === currentChannel.id && isConnected;

  // Auto-connect if user selected a voice channel and not connected
  const handleConnect = () => {
    if (currentChannel?.id && currentChannel.type === "VOICE") {
      joinVoiceChannel(currentChannel.id, currentChannel.name);
    }
  };

  const participantList = Array.from(participants.values());

  // Determine dynamic grid columns based on participant count
  const getGridCols = (count: number) => {
    if (count <= 1) return "grid-cols-1 max-w-2xl";
    if (count === 2) return "grid-cols-1 md:grid-cols-2 max-w-4xl";
    if (count <= 4) return "grid-cols-1 md:grid-cols-2 max-w-5xl";
    if (count <= 6) return "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 max-w-6xl";
    return "grid-cols-2 md:grid-cols-3 lg:grid-cols-4 max-w-7xl";
  };

  return (
    <div className="relative flex h-full flex-1 flex-col overflow-hidden bg-[#0c0e16] select-none">
      {/* Top Voice Header */}
      <div className="flex h-12 items-center justify-between px-6 border-b border-zinc-900 bg-[#090a0f]/80 backdrop-blur-sm z-10">
        <div className="flex items-center gap-2">
          <Volume2 className="h-5 w-5 text-emerald-400" />
          <h2 className="font-bold text-sm text-white">
            {currentChannel?.name || "Canal de Voz"}
          </h2>
          {isCurrentChannelActive && (
            <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/30">
              Conectado ({participantList.length})
            </span>
          )}
        </div>
      </div>

      {/* Stage Body */}
      <div className="flex flex-1 flex-col items-center justify-center p-6 overflow-y-auto">
        {!isCurrentChannelActive ? (
          /* Not Connected State */
          <div className="flex max-w-md flex-col items-center justify-center text-center p-8 rounded-3xl bg-[#121522] border border-zinc-800 shadow-2xl animate-scale-in">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 shadow-lg shadow-emerald-500/10">
              <Volume2 className="h-8 w-8" />
            </div>

            <h3 className="text-xl font-bold text-white mb-1">
              {currentChannel?.name || "Canal de Voz"}
            </h3>
            <p className="text-xs text-zinc-400 mb-6 leading-relaxed">
              Entre no canal para conversar por áudio de alta fidelidade com cancelamento de eco e supressão de ruído, ligar sua câmera ou transmitir sua tela.
            </p>

            <button
              onClick={handleConnect}
              disabled={isConnecting}
              className="flex items-center justify-center gap-2 w-full rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/30 hover:bg-emerald-500 transition-all disabled:opacity-50"
            >
              {isConnecting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Conectando ao LiveKit...</span>
                </>
              ) : (
                <>
                  <PhoneCall className="h-4 w-4" />
                  <span>Conectar ao Canal de Voz</span>
                </>
              )}
            </button>
          </div>
        ) : (
          /* Connected Grid of Participant Tiles */
          <div className="w-full flex-1 flex items-center justify-center">
            <div
              className={`grid w-full gap-4 items-center justify-center ${getGridCols(
                participantList.length
              )}`}
            >
              {participantList.map((participant) => {
                const isLocal = participant.identity === user?.id || participant.name === user?.username;
                return (
                  <ParticipantTile
                    key={participant.identity}
                    participant={participant}
                    isLocal={isLocal}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Floating Bottom Call Controls Bar */}
      {isCurrentChannelActive && (
        <div className="absolute bottom-6 left-0 right-0 flex justify-center z-20 pointer-events-none">
          <div className="pointer-events-auto">
            <VoiceControlBar />
          </div>
        </div>
      )}
    </div>
  );
}
