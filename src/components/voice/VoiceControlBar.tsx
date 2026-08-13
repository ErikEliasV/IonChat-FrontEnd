"use client";

import React from "react";
import { useVoiceStore } from "@/stores/voiceStore";
import { useServerStore } from "@/stores/serverStore";
import { useAuthStore } from "@/stores/authStore";
import { Permissions, hasPermission } from "@/lib/permissions";
import {
  Headphones,
  Mic,
  MicOff,
  Monitor,
  PhoneOff,
  Video,
  VideoOff,
  VolumeX,
  Activity,
} from "lucide-react";

export function VoiceControlBar() {
  const {
    isMuted,
    isDeafened,
    isCameraOn,
    isScreenSharing,
    ping,
    toggleMute,
    toggleDeafen,
    toggleCamera,
    toggleScreenShare,
    leaveVoiceChannel,
  } = useVoiceStore();

  const { userPermissions, currentServer } = useServerStore();
  const { user } = useAuthStore();

  const isOwner = user && currentServer && currentServer.ownerId === user.id;
  const canStream = isOwner || hasPermission(userPermissions, Permissions.STREAM);

  const pingColor =
    ping == null
      ? "text-zinc-500"
      : ping < 60
      ? "text-emerald-400"
      : ping < 150
      ? "text-amber-400"
      : "text-rose-400";

  return (
    <div className="glass-modal flex items-center gap-3 rounded-2xl px-5 py-2.5 shadow-2xl border border-zinc-800 select-none">
      {/* Ping indicator */}
      <div className="flex items-center gap-1.5 pr-2 border-r border-zinc-800">
        <Activity className={`h-4 w-4 ${pingColor}`} />
        <span className="font-mono text-xs font-semibold text-zinc-300">
          {ping != null ? `${ping}ms` : "--"}
        </span>
      </div>

      {/* Mute Button */}
      <button
        onClick={toggleMute}
        className={`flex h-11 w-11 items-center justify-center rounded-full transition-all ${
          isMuted
            ? "bg-rose-500/20 text-rose-400 border border-rose-500/30 hover:bg-rose-500/30"
            : "bg-zinc-800/80 text-zinc-200 hover:bg-zinc-700"
        }`}
        title={isMuted ? "Desmutar Microfone" : "Mutar Microfone"}
      >
        {isMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
      </button>

      {/* Deafen Button */}
      <button
        onClick={toggleDeafen}
        className={`flex h-11 w-11 items-center justify-center rounded-full transition-all ${
          isDeafened
            ? "bg-rose-500/20 text-rose-400 border border-rose-500/30 hover:bg-rose-500/30"
            : "bg-zinc-800/80 text-zinc-200 hover:bg-zinc-700"
        }`}
        title={isDeafened ? "Desativar Ensurdecer" : "Ensurdecer Áudio"}
      >
        {isDeafened ? (
          <VolumeX className="h-5 w-5" />
        ) : (
          <Headphones className="h-5 w-5" />
        )}
      </button>

      {/* Camera Button */}
      <button
        onClick={toggleCamera}
        className={`flex h-11 w-11 items-center justify-center rounded-full transition-all ${
          isCameraOn
            ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30"
            : "bg-zinc-800/80 text-zinc-200 hover:bg-zinc-700"
        }`}
        title={isCameraOn ? "Desligar Câmera" : "Ligar Câmera"}
      >
        {isCameraOn ? (
          <Video className="h-5 w-5" />
        ) : (
          <VideoOff className="h-5 w-5" />
        )}
      </button>

      {/* Screen Share Button (visible if STREAM permission) */}
      {canStream && (
        <button
          onClick={toggleScreenShare}
          className={`flex h-11 w-11 items-center justify-center rounded-full transition-all ${
            isScreenSharing
              ? "bg-ion-600 text-white shadow-lg shadow-ion-600/30 hover:bg-ion-500"
              : "bg-zinc-800/80 text-zinc-200 hover:bg-zinc-700"
          }`}
          title={
            isScreenSharing
              ? "Parar Compartilhamento de Tela"
              : "Compartilhar Tela"
          }
        >
          <Monitor className="h-5 w-5" />
        </button>
      )}

      {/* Disconnect Button */}
      <button
        onClick={leaveVoiceChannel}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-rose-600 text-white shadow-lg shadow-rose-600/30 hover:bg-rose-500 transition-all ml-1"
        title="Desconectar da Chamada"
      >
        <PhoneOff className="h-5 w-5" />
      </button>
    </div>
  );
}
