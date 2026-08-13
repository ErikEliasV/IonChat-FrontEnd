import { create } from "zustand";
import { Room, RoomEvent, Track, RemoteParticipant, RemoteTrackPublication } from "livekit-client";
import { channelApi, voiceApi } from "@/lib/api/client";
import { wsManager } from "@/lib/websocket/stompClient";

export interface ParticipantInfo {
  identity: string;
  name: string;
  isSpeaking: boolean;
  isMuted: boolean;
  hasVideo: boolean;
  hasScreenShare: boolean;
  videoTrack?: Track;
  screenTrack?: Track;
  audioTrack?: Track;
}

interface VoiceState {
  activeChannelId: string | null;
  activeChannelName: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  isMuted: boolean;
  isDeafened: boolean;
  isScreenSharing: boolean;
  isCameraOn: boolean;
  ping: number | null;
  room: Room | null;
  participants: Map<string, ParticipantInfo>;
  participantVolumes: Record<string, number>; // identity -> volume percentage (0 - 100)

  // Actions
  joinVoiceChannel: (channelId: string, channelName?: string) => Promise<void>;
  leaveVoiceChannel: () => Promise<void>;
  toggleMute: () => Promise<void>;
  toggleDeafen: () => Promise<void>;
  toggleScreenShare: () => Promise<void>;
  toggleCamera: () => Promise<void>;
  setParticipantVolume: (identity: string, volume: number) => void;
  measurePing: () => void;
  onVoiceMoved: (newChannelId: string) => Promise<void>;
}

let pingStartTime = 0;
let pingInterval: NodeJS.Timeout | null = null;

export const useVoiceStore = create<VoiceState>((set, get) => ({
  activeChannelId: null,
  activeChannelName: null,
  isConnected: false,
  isConnecting: false,
  isMuted: false,
  isDeafened: false,
  isScreenSharing: false,
  isCameraOn: false,
  ping: null,
  room: null,
  participants: new Map(),
  participantVolumes: {},

  joinVoiceChannel: async (channelId: string, channelName = "Canal de Voz") => {
    // If already connected to this channel, no-op
    if (get().activeChannelId === channelId && get().isConnected) {
      return;
    }

    // Leave any prior voice channel
    if (get().isConnected) {
      await get().leaveVoiceChannel();
    }

    set({
      isConnecting: true,
      activeChannelId: channelId,
      activeChannelName: channelName,
    });

    try {
      // 1. Get LiveKit Token and dynamic URL from backend
      const { token, url } = await voiceApi.getVoiceToken(channelId);
      if (!token) {
        throw new Error("Token de voz não retornado pelo servidor.");
      }
      const livekitUrl =
        url || process.env.NEXT_PUBLIC_LIVEKIT_URL || "ws://localhost:7880";

      // 2. Initialize LiveKit Room with native echoCancellation & noiseSuppression
      const room = new Room({
        audioCaptureDefaults: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        videoCaptureDefaults: {
          resolution: { width: 1280, height: 720, frameRate: 30 },
        },
      });

      // 3. Setup Room Event Listeners
      const updateParticipants = () => {
        const participantMap = new Map<string, ParticipantInfo>();

        // Add Local Participant
        if (room.localParticipant) {
          const lp = room.localParticipant;
          participantMap.set(lp.identity, {
            identity: lp.identity,
            name: lp.name || lp.identity,
            isSpeaking: lp.isSpeaking,
            isMuted: get().isMuted || !lp.isMicrophoneEnabled,
            hasVideo: lp.isCameraEnabled,
            hasScreenShare: lp.isScreenShareEnabled,
          });
        }

        // Add Remote Participants
        room.remoteParticipants.forEach((rp) => {
          let hasVideo = false;
          let hasScreenShare = false;
          let videoTrack: Track | undefined;
          let screenTrack: Track | undefined;
          let audioTrack: Track | undefined;

          rp.trackPublications.forEach((pub) => {
            if (pub.track) {
              if (pub.source === Track.Source.Camera) {
                hasVideo = true;
                videoTrack = pub.track;
              } else if (pub.source === Track.Source.ScreenShare) {
                hasScreenShare = true;
                screenTrack = pub.track;
              } else if (pub.source === Track.Source.Microphone) {
                audioTrack = pub.track;
              }
            }
          });

          participantMap.set(rp.identity, {
            identity: rp.identity,
            name: rp.name || rp.identity,
            isSpeaking: rp.isSpeaking,
            isMuted: !rp.isMicrophoneEnabled,
            hasVideo,
            hasScreenShare,
            videoTrack,
            screenTrack,
            audioTrack,
          });
        });

        set({ participants: participantMap });
      };

      room
        .on(RoomEvent.Connected, updateParticipants)
        .on(RoomEvent.ParticipantConnected, updateParticipants)
        .on(RoomEvent.ParticipantDisconnected, updateParticipants)
        .on(RoomEvent.TrackSubscribed, updateParticipants)
        .on(RoomEvent.TrackUnsubscribed, updateParticipants)
        .on(RoomEvent.TrackMuted, updateParticipants)
        .on(RoomEvent.TrackUnmuted, updateParticipants)
        .on(RoomEvent.ActiveSpeakersChanged, updateParticipants)
        .on(RoomEvent.Disconnected, () => {
          set({
            isConnected: false,
            isConnecting: false,
            activeChannelId: null,
            room: null,
            participants: new Map(),
          });
        });

      // 4. Connect to Room
      await room.connect(livekitUrl, token);

      // Enable microphone by default unless user was muted
      if (!get().isMuted) {
        await room.localParticipant.setMicrophoneEnabled(true);
      }

      set({
        isConnected: true,
        isConnecting: false,
        room,
      });

      updateParticipants();

      // 5. Notify backend of join
      await channelApi.joinVoiceChannel(channelId).catch(() => {});

      // 6. Start Ping Heartbeat & listen for moves
      wsManager.activate();
      wsManager.subscribe("/user/queue/pong", () => {
        if (pingStartTime > 0) {
          const latency = Date.now() - pingStartTime;
          set({ ping: latency });
        }
      });

      wsManager.subscribe("/user/queue/voice.moved", (payload: any) => {
        const destId = typeof payload === "string" ? payload : payload?.channelId;
        if (destId) {
          get().onVoiceMoved(destId);
        }
      });

      if (pingInterval) clearInterval(pingInterval);
      pingInterval = setInterval(() => {
        get().measurePing();
      }, 5000);
      get().measurePing();
    } catch (err: any) {
      set({
        isConnected: false,
        isConnecting: false,
        activeChannelId: null,
        room: null,
      });
      throw err;
    }
  },

  leaveVoiceChannel: async () => {
    const { activeChannelId, room } = get();
    if (pingInterval) clearInterval(pingInterval);

    if (room) {
      try {
        await room.disconnect();
      } catch {}
    }

    if (activeChannelId) {
      try {
        await channelApi.leaveVoiceChannel(activeChannelId);
      } catch {}
    }

    set({
      isConnected: false,
      isConnecting: false,
      activeChannelId: null,
      activeChannelName: null,
      room: null,
      isScreenSharing: false,
      isCameraOn: false,
      ping: null,
      participants: new Map(),
    });
  },

  toggleMute: async () => {
    const { room, isMuted } = get();
    const newMuted = !isMuted;
    set({ isMuted: newMuted });

    if (room?.localParticipant) {
      await room.localParticipant.setMicrophoneEnabled(!newMuted);
    }
  },

  toggleDeafen: async () => {
    const { room, isDeafened, isMuted } = get();
    const newDeafened = !isDeafened;

    set({
      isDeafened: newDeafened,
      isMuted: newDeafened ? true : isMuted,
    });

    if (room) {
      // Mute/unmute microphone
      if (room.localParticipant) {
        await room.localParticipant.setMicrophoneEnabled(!newDeafened && !isMuted);
      }
      // Mute/unmute remote audio tracks locally
      room.remoteParticipants.forEach((rp) => {
        rp.audioTrackPublications.forEach((pub) => {
          if (pub.track) {
            (pub.track as any).setVolume?.(newDeafened ? 0 : 1);
          }
        });
      });
    }
  },

  toggleScreenShare: async () => {
    const { room, isScreenSharing } = get();
    if (!room?.localParticipant) return;

    try {
      const nextState = !isScreenSharing;
      await room.localParticipant.setScreenShareEnabled(nextState);
      set({ isScreenSharing: nextState });
    } catch (err: any) {
      console.error("Screen share error:", err);
      set({ isScreenSharing: false });
    }
  },

  toggleCamera: async () => {
    const { room, isCameraOn } = get();
    if (!room?.localParticipant) return;

    try {
      const nextState = !isCameraOn;
      await room.localParticipant.setCameraEnabled(nextState);
      set({ isCameraOn: nextState });
    } catch (err: any) {
      console.error("Camera error:", err);
      set({ isCameraOn: false });
    }
  },

  setParticipantVolume: (identity: string, volume: number) => {
    const { room } = get();
    set((state) => ({
      participantVolumes: { ...state.participantVolumes, [identity]: volume },
    }));

    if (room) {
      const participant = room.getParticipantByIdentity(identity);
      if (participant) {
        participant.audioTrackPublications.forEach((pub) => {
          if (pub.track && (pub.track as any).setVolume) {
            (pub.track as any).setVolume(volume / 100);
          }
        });
      }
    }
  },

  measurePing: () => {
    pingStartTime = Date.now();
    wsManager.publish("/app/ping", {});
  },

  onVoiceMoved: async (newChannelId: string) => {
    await get().joinVoiceChannel(newChannelId, "Canal Transferido");
  },
}));
