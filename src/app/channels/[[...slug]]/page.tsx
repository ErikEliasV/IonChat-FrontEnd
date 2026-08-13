"use client";

import React, { useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useServerStore } from "@/stores/serverStore";
import { useUIStore } from "@/stores/uiStore";
import { ModalRoot } from "@/components/modals/ModalRoot";
import { ChatView } from "@/components/chat/ChatView";
import { FriendsView } from "@/components/friends/FriendsView";
import { VoiceStage } from "@/components/voice/VoiceStage";

export default function AppPage() {
  const { currentServer, currentChannel } = useServerStore();
  const { activeTab } = useUIStore();

  const renderContent = () => {
    if (!currentServer || activeTab === "friends") {
      return <FriendsView />;
    }

    if (currentChannel?.type === "VOICE" || activeTab === "voice") {
      return <VoiceStage />;
    }

    return <ChatView />;
  };

  return (
    <AppLayout>
      {renderContent()}
      <ModalRoot />
    </AppLayout>
  );
}
