"use client";

import React from "react";
import { useUIStore } from "@/stores/uiStore";
import { UserSettingsModal } from "./UserSettingsModal";
import { CreateServerModal } from "../servers/CreateServerModal";
import { JoinServerModal } from "../servers/JoinServerModal";
import { InviteModal } from "../servers/InviteModal";
import { CreateChannelModal } from "../servers/CreateChannelModal";
import { CreateCategoryModal } from "../servers/CreateCategoryModal";
import { ServerSettingsModal } from "../servers/ServerSettingsModal";
import { MemberActionModal } from "../servers/MemberActionModal";

export function ModalRoot() {
  const { activeModal } = useUIStore();

  if (!activeModal) return null;

  switch (activeModal) {
    case "user-settings":
      return <UserSettingsModal />;
    case "create-server":
      return <CreateServerModal />;
    case "join-server":
      return <JoinServerModal />;
    case "create-invite":
      return <InviteModal />;
    case "create-channel":
      return <CreateChannelModal />;
    case "create-category":
      return <CreateCategoryModal />;
    case "server-settings":
      return <ServerSettingsModal />;
    case "member-action":
      return <MemberActionModal />;
    default:
      return null;
  }
}
