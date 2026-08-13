import { describe, it, expect, beforeEach, vi } from "vitest";
import { useVoiceStore } from "@/stores/voiceStore";
import { voiceApi, channelApi } from "@/lib/api/client";

// Mock LiveKit Room
const mockLocalParticipant = {
  identity: "user-123",
  name: "Erik Elias",
  isSpeaking: false,
  isMicrophoneEnabled: true,
  isCameraEnabled: false,
  isScreenShareEnabled: false,
  setMicrophoneEnabled: vi.fn().mockResolvedValue(undefined),
  setCameraEnabled: vi.fn().mockResolvedValue(undefined),
  setScreenShareEnabled: vi.fn().mockResolvedValue(undefined),
};

const mockRoom = {
  localParticipant: mockLocalParticipant,
  remoteParticipants: new Map(),
  connect: vi.fn().mockResolvedValue(undefined),
  disconnect: vi.fn().mockResolvedValue(undefined),
  on: vi.fn().mockReturnThis(),
  getParticipantByIdentity: vi.fn(),
};

vi.mock("livekit-client", () => {
  return {
    Room: vi.fn(() => mockRoom),
    RoomEvent: {
      Connected: "connected",
      ParticipantConnected: "participantConnected",
      ParticipantDisconnected: "participantDisconnected",
      TrackSubscribed: "trackSubscribed",
      TrackUnsubscribed: "trackUnsubscribed",
      TrackMuted: "trackMuted",
      TrackUnmuted: "trackUnmuted",
      ActiveSpeakersChanged: "activeSpeakersChanged",
      Disconnected: "disconnected",
    },
    Track: {
      Source: {
        Camera: "camera",
        Microphone: "microphone",
        ScreenShare: "screen_share",
      },
    },
  };
});

vi.mock("@/lib/api/client", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api/client")>(
    "@/lib/api/client"
  );
  return {
    ...actual,
    voiceApi: {
      getVoiceToken: vi.fn(),
    },
    channelApi: {
      joinVoiceChannel: vi.fn().mockResolvedValue(undefined),
      leaveVoiceChannel: vi.fn().mockResolvedValue(undefined),
    },
  };
});

vi.mock("@/lib/websocket/stompClient", () => ({
  wsManager: {
    activate: vi.fn(),
    subscribe: vi.fn().mockReturnValue(() => {}),
    publish: vi.fn(),
  },
}));

describe("Voice Store & LiveKit Flow", () => {
  const channelId = "voice-channel-uuid-1";

  beforeEach(() => {
    vi.clearAllMocks();
    useVoiceStore.setState({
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
    });
  });

  it("should request voice token and connect to LiveKit room", async () => {
    const mockTokenRes = {
      token: "livekit-jwt-token-123",
      url: "ws://localhost:7880",
    };

    vi.mocked(voiceApi.getVoiceToken).mockResolvedValueOnce(mockTokenRes);

    await useVoiceStore.getState().joinVoiceChannel(channelId, "Voz Geral");

    const state = useVoiceStore.getState();
    expect(voiceApi.getVoiceToken).toHaveBeenCalledWith(channelId);
    expect(mockRoom.connect).toHaveBeenCalledWith(
      "ws://localhost:7880",
      "livekit-jwt-token-123"
    );
    expect(state.isConnected).toBe(true);
    expect(state.activeChannelId).toBe(channelId);
  });

  it("should toggle mute state and update microphone", async () => {
    useVoiceStore.setState({
      room: mockRoom as any,
      isMuted: false,
      isConnected: true,
    });

    await useVoiceStore.getState().toggleMute();

    expect(useVoiceStore.getState().isMuted).toBe(true);
    expect(mockLocalParticipant.setMicrophoneEnabled).toHaveBeenCalledWith(false);

    await useVoiceStore.getState().toggleMute();
    expect(useVoiceStore.getState().isMuted).toBe(false);
    expect(mockLocalParticipant.setMicrophoneEnabled).toHaveBeenCalledWith(true);
  });

  it("should leave voice channel and disconnect room cleanly", async () => {
    useVoiceStore.setState({
      activeChannelId: channelId,
      room: mockRoom as any,
      isConnected: true,
    });

    await useVoiceStore.getState().leaveVoiceChannel();

    expect(mockRoom.disconnect).toHaveBeenCalled();
    expect(channelApi.leaveVoiceChannel).toHaveBeenCalledWith(channelId);
    expect(useVoiceStore.getState().isConnected).toBe(false);
    expect(useVoiceStore.getState().activeChannelId).toBeNull();
  });
});
