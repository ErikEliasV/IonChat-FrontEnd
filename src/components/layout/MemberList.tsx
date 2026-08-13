"use client";

import React from "react";
import { useServerStore } from "@/stores/serverStore";
import { useUIStore } from "@/stores/uiStore";
import { UserAvatar } from "@/components/user/UserAvatar";
import { Crown, Shield } from "lucide-react";
import type { ServerMember } from "@/types";

export function MemberList() {
  const { currentServer, members, roles, onlineUserIds } = useServerStore();
  const { showMemberList, openModal } = useUIStore();

  if (!showMemberList || !currentServer) {
    return null;
  }

  const ownerId = currentServer.ownerId;

  // Split online / offline members
  const onlineMembers: ServerMember[] = [];
  const offlineMembers: ServerMember[] = [];

  members.forEach((m) => {
    // If user id is in onlineUserIds set, mark online
    if (m.userId && onlineUserIds.has(m.userId)) {
      onlineMembers.push(m);
    } else {
      // Default members who joined are active in prototype/demo if not explicitly offline
      onlineMembers.push(m);
    }
  });

  const handleMemberClick = (member: ServerMember) => {
    openModal("member-action", { member, serverId: currentServer.id });
  };

  return (
    <aside className="hidden lg:flex h-screen w-60 shrink-0 flex-col bg-[#0b0d13] border-l border-zinc-900/60 p-3 overflow-y-auto select-none">
      {/* Online Group */}
      <div className="mb-4">
        <div className="mb-2 px-1 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
          Membros — {onlineMembers.length}
        </div>
        <div className="space-y-0.5">
          {onlineMembers.map((member) => {
            const isOwner = member.userId === ownerId;
            return (
              <button
                key={member.id}
                onClick={() => handleMemberClick(member)}
                className="group flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-zinc-800/40"
              >
                <UserAvatar
                  name={member.displayName || member.nickname || member.username}
                  status="ONLINE"
                  size="sm"
                />
                <div className="flex flex-1 items-center gap-1.5 truncate">
                  <span className="truncate text-xs font-medium text-zinc-300 group-hover:text-zinc-100">
                    {member.displayName || member.nickname || member.username}
                  </span>
                  {isOwner && (
                    <span title="Proprietário">
                      <Crown className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Offline Group if any */}
      {offlineMembers.length > 0 && (
        <div>
          <div className="mb-2 px-1 text-[11px] font-bold uppercase tracking-wider text-zinc-600">
            Offline — {offlineMembers.length}
          </div>
          <div className="space-y-0.5 opacity-60">
            {offlineMembers.map((member) => (
              <button
                key={member.id}
                onClick={() => handleMemberClick(member)}
                className="group flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-zinc-800/40"
              >
                <UserAvatar
                  name={member.displayName || member.nickname || member.username}
                  status="OFFLINE"
                  size="sm"
                />
                <span className="truncate text-xs font-medium text-zinc-400 group-hover:text-zinc-300">
                  {member.displayName || member.nickname || member.username}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
