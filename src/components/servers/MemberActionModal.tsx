"use client";

import React, { useState } from "react";
import { useUIStore } from "@/stores/uiStore";
import { useServerStore } from "@/stores/serverStore";
import { roleApi, serverApi } from "@/lib/api/client";
import { UserAvatar } from "@/components/user/UserAvatar";
import { X, Shield, UserMinus, Ban, Check, Loader2 } from "lucide-react";
import type { ServerMember } from "@/types";

export function MemberActionModal() {
  const { closeModal, modalData } = useUIStore();
  const { currentServer, roles, refreshMembers } = useServerStore();

  const member: ServerMember | undefined = modalData?.member;
  const serverId: string | undefined = modalData?.serverId || currentServer?.id;

  const [isLoading, setIsLoading] = useState(false);
  const [assignedRoleIds, setAssignedRoleIds] = useState<Set<string>>(new Set());

  if (!member || !serverId) return null;

  const isOwner = member.userId === currentServer?.ownerId;

  const handleToggleRole = async (roleId: string) => {
    if (!member.userId) return;
    const isAssigned = assignedRoleIds.has(roleId);
    setIsLoading(true);
    try {
      if (isAssigned) {
        await roleApi.removeRole(serverId, roleId, member.userId);
        setAssignedRoleIds((prev) => {
          const next = new Set(prev);
          next.delete(roleId);
          return next;
        });
      } else {
        await roleApi.assignRole(serverId, roleId, member.userId);
        setAssignedRoleIds((prev) => {
          const next = new Set(prev);
          next.add(roleId);
          return next;
        });
      }
      await refreshMembers();
    } catch (err: any) {
      alert(err?.message || "Erro ao atualizar cargo do membro.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleKick = async () => {
    if (!member.userId) return;
    if (confirm(`Expulsar ${member.displayName || member.username} do servidor?`)) {
      try {
        await serverApi.kickMember(serverId, member.userId);
        await refreshMembers();
        closeModal();
      } catch (err: any) {
        alert(err?.message || "Erro ao expulsar membro.");
      }
    }
  };

  const handleBan = async () => {
    if (!member.userId) return;
    const reason = prompt("Motivo do banimento (opcional):");
    if (reason !== null) {
      try {
        await serverApi.banMember(serverId, member.userId, reason || undefined);
        await refreshMembers();
        closeModal();
      } catch (err: any) {
        alert(err?.message || "Erro ao banir membro.");
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in select-none">
      <div className="glass-modal relative w-full max-w-md rounded-2xl border border-zinc-800 p-6 shadow-2xl">
        <button
          onClick={closeModal}
          className="absolute right-4 top-4 rounded-full p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Member Header */}
        <div className="flex items-center gap-4 mb-6">
          <UserAvatar
            name={member.displayName || member.nickname || member.username}
            size="lg"
          />
          <div>
            <h3 className="font-bold text-lg text-white">
              {member.displayName || member.nickname || member.username}
            </h3>
            <p className="text-xs text-zinc-400">@{member.username}</p>
          </div>
        </div>

        {/* Assign Roles Section */}
        <div className="mb-6">
          <div className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2.5">
            Atribuir Cargos
          </div>
          <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
            {roles
              .filter((r) => r.name !== "@everyone")
              .map((role) => {
                const isChecked = role.id ? assignedRoleIds.has(role.id) : false;
                return (
                  <button
                    key={role.id}
                    onClick={() => role.id && handleToggleRole(role.id)}
                    disabled={isLoading}
                    className={`flex w-full items-center justify-between rounded-lg p-2 text-xs font-medium border transition-colors ${
                      isChecked
                        ? "bg-zinc-800/80 border-ion-500 text-white"
                        : "bg-[#12151f] border-zinc-800 text-zinc-300 hover:bg-zinc-800/40"
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: role.color || "#99aab5" }}
                      />
                      <span className="truncate">{role.name}</span>
                    </div>
                    {isChecked && <Check className="h-4 w-4 text-ion-400 shrink-0" />}
                  </button>
                );
              })}
          </div>
        </div>

        {/* Moderation Actions */}
        {!isOwner && (
          <div className="pt-4 border-t border-zinc-800/80 flex items-center justify-end gap-2">
            <button
              onClick={handleKick}
              className="flex items-center gap-1.5 rounded-lg bg-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 transition-colors"
            >
              <UserMinus className="h-4 w-4" />
              <span>Expulsar</span>
            </button>
            <button
              onClick={handleBan}
              className="flex items-center gap-1.5 rounded-lg bg-rose-600/20 px-4 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-600/30 transition-colors"
            >
              <Ban className="h-4 w-4" />
              <span>Banir</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
