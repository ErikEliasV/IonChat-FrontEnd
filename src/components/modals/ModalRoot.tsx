"use client";

import React from "react";
import { useUIStore } from "@/stores/uiStore";
import { UserSettingsModal } from "./UserSettingsModal";

export function ModalRoot() {
  const { activeModal } = useUIStore();

  if (!activeModal) return null;

  switch (activeModal) {
    case "user-settings":
      return <UserSettingsModal />;
    default:
      return null;
  }
}
