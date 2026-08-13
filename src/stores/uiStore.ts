import { create } from "zustand";

export type ModalType =
  | "create-server"
  | "join-server"
  | "server-settings"
  | "user-settings"
  | "create-channel"
  | "create-category"
  | "create-invite"
  | "edit-channel"
  | "edit-category"
  | "member-action"
  | "profile-modal"
  | null;

export type FriendsTab = "online" | "all" | "pending" | "blocked" | "add";

interface UIState {
  activeModal: ModalType;
  modalData: any;
  showMemberList: boolean;
  activeTab: "friends" | "chat" | "voice";
  friendsTab: FriendsTab;

  // Actions
  openModal: (type: ModalType, data?: any) => void;
  closeModal: () => void;
  toggleMemberList: () => void;
  setShowMemberList: (show: boolean) => void;
  setActiveTab: (tab: "friends" | "chat" | "voice") => void;
  setFriendsTab: (tab: FriendsTab) => void;
}

export const useUIStore = create<UIState>((set) => ({
  activeModal: null,
  modalData: null,
  showMemberList: true,
  activeTab: "friends",
  friendsTab: "online",

  openModal: (type, data = null) =>
    set({ activeModal: type, modalData: data }),
  closeModal: () => set({ activeModal: null, modalData: null }),

  toggleMemberList: () =>
    set((state) => ({ showMemberList: !state.showMemberList })),
  setShowMemberList: (show) => set({ showMemberList: show }),

  setActiveTab: (tab) => set({ activeTab: tab }),
  setFriendsTab: (tab) => set({ friendsTab: tab }),
}));
