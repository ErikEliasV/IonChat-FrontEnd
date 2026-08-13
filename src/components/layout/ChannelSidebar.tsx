"use client";

import React, { useState } from "react";
import { useServerStore } from "@/stores/serverStore";
import { useAuthStore } from "@/stores/authStore";
import { useUIStore } from "@/stores/uiStore";
import { UserAvatar } from "@/components/user/UserAvatar";
import { UserStatusPicker } from "@/components/user/UserStatusPicker";
import { Permissions, hasPermission } from "@/lib/permissions";
import {
  ChevronDown,
  Hash,
  Headphones,
  Mic,
  MicOff,
  Plus,
  Settings,
  Shield,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
  LogOut,
  FolderPlus,
} from "lucide-react";
import { useVoiceStore } from "@/stores/voiceStore";
import { ActiveCallBar } from "@/components/voice/ActiveCallBar";
import type { Channel } from "@/types";

export function ChannelSidebar() {
  const {
    currentServerId,
    currentServer,
    categories,
    channels,
    currentChannelId,
    selectChannel,
    userPermissions,
  } = useServerStore();

  const { user } = useAuthStore();
  const { openModal, activeTab, setActiveTab } = useUIStore();
  const {
    isMuted: voiceIsMuted,
    isDeafened: voiceIsDeafened,
    toggleMute: voiceStoreMute,
    toggleDeafen: voiceStoreDeafen,
  } = useVoiceStore();

  const [isServerMenuOpen, setIsServerMenuOpen] = useState(false);
  const [isStatusPickerOpen, setIsStatusPickerOpen] = useState(false);
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({});

  // Local audio quick toggle state
  const [isMuted, setIsMuted] = useState(false);
  const [isDeafened, setIsDeafened] = useState(false);

  const isHome = !currentServerId || currentServerId === "@me";

  const isOwner = user && currentServer && currentServer.ownerId === user.id;
  const canManageServer = isOwner || hasPermission(userPermissions, Permissions.MANAGE_SERVER);
  const canManageChannels = isOwner || hasPermission(userPermissions, Permissions.MANAGE_CHANNELS);
  const canCreateInvite = isOwner || hasPermission(userPermissions, Permissions.CREATE_INVITE);

  const toggleCategory = (catId: string) => {
    setCollapsedCategories((prev) => ({
      ...prev,
      [catId]: !prev[catId],
    }));
  };

  const handleChannelClick = (channel: Channel) => {
    selectChannel(channel.id || null);
    if (channel.type === "VOICE") {
      setActiveTab("voice");
    } else {
      setActiveTab("chat");
    }
  };

  // Group channels by category
  const uncategorizedChannels = channels.filter((c) => !c.categoryId);
  const channelsByCategory = categories.map((cat) => ({
    category: cat,
    channels: channels.filter((c) => c.categoryId === cat.id),
  }));

  return (
    <aside className="relative flex h-screen w-60 shrink-0 flex-col bg-[#0b0d13] border-r border-zinc-900/60 select-none">
      {/* Header */}
      {isHome ? (
        <div className="flex h-12 items-center px-4 border-b border-zinc-900 shadow-sm">
          <span className="font-semibold text-sm tracking-wide text-zinc-100">
            IonChat
          </span>
        </div>
      ) : (
        <div className="relative">
          <button
            onClick={() => setIsServerMenuOpen(!isServerMenuOpen)}
            className="flex h-12 w-full items-center justify-between px-4 font-semibold text-sm text-zinc-100 transition-colors hover:bg-zinc-800/40 border-b border-zinc-900"
          >
            <span className="truncate">{currentServer?.name || "Servidor"}</span>
            <ChevronDown
              className={`h-4 w-4 text-zinc-400 transition-transform ${
                isServerMenuOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {/* Server Options Dropdown */}
          {isServerMenuOpen && (
            <div className="glass-modal absolute top-13 left-2 right-2 z-50 rounded-xl p-1.5 shadow-2xl border border-zinc-800 animate-scale-in">
              {canCreateInvite && (
                <button
                  onClick={() => {
                    setIsServerMenuOpen(false);
                    openModal("create-invite", { serverId: currentServerId });
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium text-ion-400 hover:bg-ion-600/20"
                >
                  <span>Convidar Pessoas</span>
                  <UserPlus className="h-4 w-4" />
                </button>
              )}

              {canManageServer && (
                <button
                  onClick={() => {
                    setIsServerMenuOpen(false);
                    openModal("server-settings", { serverId: currentServerId });
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
                >
                  <span>Configurações do Servidor</span>
                  <Settings className="h-4 w-4 text-zinc-400" />
                </button>
              )}

              {canManageChannels && (
                <>
                  <button
                    onClick={() => {
                      setIsServerMenuOpen(false);
                      openModal("create-channel", { serverId: currentServerId });
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
                  >
                    <span>Criar Canal</span>
                    <Plus className="h-4 w-4 text-zinc-400" />
                  </button>

                  <button
                    onClick={() => {
                      setIsServerMenuOpen(false);
                      openModal("create-category", { serverId: currentServerId });
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
                  >
                    <span>Criar Categoria</span>
                    <FolderPlus className="h-4 w-4 text-zinc-400" />
                  </button>
                </>
              )}

              {!isOwner && (
                <button
                  onClick={() => {
                    setIsServerMenuOpen(false);
                    openModal("member-action", { action: "leave", serverId: currentServerId });
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/15"
                >
                  <span>Sair do Servidor</span>
                  <LogOut className="h-4 w-4" />
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Navigation Body */}
      <div className="flex-1 overflow-y-auto px-2 py-3 space-y-4">
        {isHome ? (
          /* Direct Messages & Friends Navigation */
          <div className="space-y-1">
            <button
              onClick={() => setActiveTab("friends")}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                activeTab === "friends"
                  ? "bg-zinc-800 text-white"
                  : "text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200"
              }`}
            >
              <Users className="h-5 w-5 text-ion-400" />
              <span>Amigos</span>
            </button>
          </div>
        ) : (
          /* Channels by Category */
          <div className="space-y-4">
            {/* Uncategorized Channels */}
            {uncategorizedChannels.length > 0 && (
              <div className="space-y-0.5">
                {uncategorizedChannels.map((channel) => {
                  const isActive = currentChannelId === channel.id;
                  const isVoice = channel.type === "VOICE";
                  return (
                    <button
                      key={channel.id}
                      onClick={() => handleChannelClick(channel)}
                      className={`group flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs font-medium transition-colors ${
                        isActive
                          ? "bg-zinc-800 text-white font-semibold"
                          : "text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200"
                      }`}
                    >
                      {isVoice ? (
                        <Volume2 className="h-4 w-4 shrink-0 text-zinc-400 group-hover:text-zinc-200" />
                      ) : (
                        <Hash className="h-4 w-4 shrink-0 text-zinc-400 group-hover:text-zinc-200" />
                      )}
                      <span className="truncate">{channel.name}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Categorized Channels */}
            {channelsByCategory.map(({ category, channels: catChannels }) => {
              const catId = category.id || "";
              const isCollapsed = catId ? collapsedCategories[catId] : false;
              return (
                <div key={catId || category.name} className="space-y-0.5">
                  {/* Category Header */}
                  <div className="group flex items-center justify-between px-1 py-1 text-[11px] font-bold uppercase tracking-wider text-zinc-500 hover:text-zinc-300">
                    <button
                      onClick={() => catId && toggleCategory(catId)}
                      className="flex items-center gap-1 truncate"
                    >
                      <ChevronDown
                        className={`h-3 w-3 transition-transform ${
                          isCollapsed ? "-rotate-90" : ""
                        }`}
                      />
                      <span className="truncate">{category.name}</span>
                    </button>
                    {canManageChannels && (
                      <button
                        onClick={() =>
                          openModal("create-channel", {
                            serverId: currentServerId,
                            categoryId: catId,
                          })
                        }
                        className="opacity-0 group-hover:opacity-100 hover:text-white"
                        title="Criar Canal na Categoria"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Channel Items */}
                  {!isCollapsed && (
                    <div className="space-y-0.5 pl-1">
                      {catChannels.map((channel) => {
                        const isActive = currentChannelId === channel.id;
                        const isVoice = channel.type === "VOICE";
                        return (
                          <button
                            key={channel.id}
                            onClick={() => handleChannelClick(channel)}
                            className={`group flex w-full items-center justify-between rounded-md px-2 py-1.5 text-xs font-medium transition-colors ${
                              isActive
                                ? "bg-zinc-800 text-white font-semibold"
                                : "text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200"
                            }`}
                          >
                            <div className="flex items-center gap-2 truncate">
                              {isVoice ? (
                                <Volume2 className="h-4 w-4 shrink-0 text-zinc-400 group-hover:text-zinc-200" />
                              ) : (
                                <Hash className="h-4 w-4 shrink-0 text-zinc-400 group-hover:text-zinc-200" />
                              )}
                              <span className="truncate">{channel.name}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* User Status Popover */}
      {isStatusPickerOpen && (
        <UserStatusPicker onClose={() => setIsStatusPickerOpen(false)} />
      )}

      {/* Active Call Widget */}
      <ActiveCallBar />

      {/* Bottom User Bar */}
      <div className="flex h-14 items-center justify-between bg-[#08090d] px-2.5 border-t border-zinc-900">
        {/* User Info with Avatar & Status */}
        <button
          onClick={() => setIsStatusPickerOpen(!isStatusPickerOpen)}
          className="flex items-center gap-2 rounded-md p-1 hover:bg-zinc-800/50 transition-colors text-left max-w-[120px] truncate"
        >
          <UserAvatar
            src={user?.avatarUrl}
            name={user?.displayName || user?.username}
            status={user?.status}
            size="sm"
          />
          <div className="flex flex-col truncate">
            <span className="text-xs font-semibold text-zinc-100 truncate">
              {user?.displayName || user?.username || "Usuário"}
            </span>
            <span className="text-[10px] text-zinc-400 truncate leading-none">
              @{user?.username || "usuario"}
            </span>
          </div>
        </button>

        {/* Quick Actions */}
        <div className="flex items-center gap-0.5 text-zinc-400">
          <button
            onClick={() => voiceStoreMute()}
            className={`rounded-md p-1.5 transition-colors ${
              voiceIsMuted
                ? "text-rose-400 bg-rose-500/10 hover:bg-rose-500/20"
                : "hover:bg-zinc-800 hover:text-zinc-200"
            }`}
            title={voiceIsMuted ? "Desmutar Microfone" : "Mutar Microfone"}
          >
            {voiceIsMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </button>

          <button
            onClick={() => voiceStoreDeafen()}
            className={`rounded-md p-1.5 transition-colors ${
              voiceIsDeafened
                ? "text-rose-400 bg-rose-500/10 hover:bg-rose-500/20"
                : "hover:bg-zinc-800 hover:text-zinc-200"
            }`}
            title={voiceIsDeafened ? "Desativar Ensurdecer" : "Ensurdecer Áudio"}
          >
            {voiceIsDeafened ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Headphones className="h-4 w-4" />
            )}
          </button>

          <button
            onClick={() => openModal("user-settings")}
            className="rounded-md p-1.5 hover:bg-zinc-800 hover:text-zinc-200 transition-colors"
            title="Configurações de Usuário"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
