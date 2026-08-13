"use client";

import React from "react";
import { useUIStore } from "@/stores/uiStore";

export function ModalRoot() {
  const { activeModal, closeModal } = useUIStore();

  if (!activeModal) return null;

  // We will dynamically render specific modals here
  return null;
}
