"use client";

import React, { useEffect, useRef, useState } from "react";
import { UserAvatar } from "@/components/user/UserAvatar";
import { useVoiceStore, type ParticipantInfo } from "@/stores/voiceStore";
import { MicOff, Monitor, Volume2, Video } from "lucide-react";

interface ParticipantTileProps {
  participant: ParticipantInfo;
  isLocal?: boolean;
}

export function ParticipantTile({ participant, isLocal = false }: ParticipantTileProps) {
  const { participantVolumes, setParticipantVolume } = useVoiceStore();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);

  const currentVolume = participantVolumes[participant.identity] ?? 100;
  const activeTrack = participant.screenTrack || participant.videoTrack;

  useEffect(() => {
    if (videoRef.current && activeTrack) {
      activeTrack.attach(videoRef.current);
      return () => {
        activeTrack.detach();
      };
    }
  }, [activeTrack]);

  return (
    <div
      onMouseEnter={() => !isLocal && setShowVolumeSlider(true)}
      onMouseLeave={() => setShowVolumeSlider(false)}
      className="group relative flex aspect-video w-full flex-col items-center justify-center overflow-hidden rounded-2xl bg-[#141724] border border-zinc-800/80 shadow-lg"
    >
      {/* Video Stream Element */}
      {activeTrack ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isLocal}
          className="h-full w-full object-cover"
        />
      ) : (
        /* Avatar with Speaking Ring */
        <div className="relative flex flex-col items-center justify-center">
          <div
            className={`rounded-full transition-all duration-150 ${
              participant.isSpeaking
                ? "ring-4 ring-emerald-500 ring-offset-4 ring-offset-[#141724] animate-speaking-pulse"
                : ""
            }`}
          >
            <UserAvatar name={participant.name} size="xl" showStatus={false} />
          </div>
        </div>
      )}

      {/* Name and Status Tag (Bottom Left) */}
      <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-lg bg-black/60 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-md">
        {participant.hasScreenShare ? (
          <Monitor className="h-3.5 w-3.5 text-ion-400" />
        ) : participant.hasVideo ? (
          <Video className="h-3.5 w-3.5 text-emerald-400" />
        ) : null}

        <span className="truncate max-w-[140px]">
          {participant.name} {isLocal && "(Você)"}
        </span>

        {participant.isMuted && (
          <MicOff className="h-3.5 w-3.5 text-rose-400 shrink-0" />
        )}
      </div>

      {/* Individual Volume Control for Remote Participants (Top Right on Hover) */}
      {!isLocal && showVolumeSlider && (
        <div className="glass-modal absolute top-3 right-3 flex items-center gap-2 rounded-xl p-2 text-xs shadow-xl animate-scale-in">
          <Volume2 className="h-4 w-4 text-zinc-400 shrink-0" />
          <input
            type="range"
            min="0"
            max="200"
            value={currentVolume}
            onChange={(e) =>
              setParticipantVolume(participant.identity, Number(e.target.value))
            }
            className="h-1.5 w-20 cursor-pointer accent-ion-500"
          />
          <span className="w-8 font-mono text-[10px] text-zinc-300">
            {currentVolume}%
          </span>
        </div>
      )}
    </div>
  );
}
