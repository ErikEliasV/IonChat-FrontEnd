"use client";

import React, { useState } from "react";
import { useServerStore } from "@/stores/serverStore";
import { useAuthStore } from "@/stores/authStore";
import { useUIStore } from "@/stores/uiStore";
import { channelApi, roleApi, serverApi } from "@/lib/api/client";
import { PERMISSION_LIST, Permissions, combinePermissions } from "@/lib/permissions";
import { UserAvatar } from "@/components/user/UserAvatar";
import {
  AlertCircle,
  Check,
  Crown,
  Folder,
  Hash,
  Loader2,
  Plus,
  Settings,
  Shield,
  Trash2,
  UserMinus,
  Users,
  Volume2,
  X,
  Ban,
} from "lucide-react";
import type { Role, ServerMember } from "@/types";

type Tab = "overview" | "roles" | "channels" | "members";

export function ServerSettingsModal() {
  const { closeModal } = useUIStore();
  const { user } = useAuthStore();
  const {
    currentServer,
    roles,
    members,
    channels,
    categories,
    refreshRoles,
    refreshMembers,
    refreshChannels,
    refreshCategories,
    loadMyServers,
    selectServer,
  } = useServerStore();

  const [activeTab, setActiveTab] = useState<Tab>("overview");

  // Overview Form
  const [serverName, setServerName] = useState(currentServer?.name || "");

  // Roles Tab State
  const [selectedRole, setSelectedRole] = useState<Role | null>(roles[0] || null);
  const [roleName, setRoleName] = useState(roles[0]?.name || "");
  const [roleColor, setRoleColor] = useState(roles[0]?.color || "#99aab5");
  const [rolePermissions, setRolePermissions] = useState<bigint>(
    roles[0]?.permissions != null ? BigInt(roles[0].permissions) : 0n
  );
  const [isCreatingRole, setIsCreatingRole] = useState(false);

  // Status & Feedback
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  if (!currentServer) return null;
  const isOwner = user?.id === currentServer.ownerId;

  // Handle Save Server Name
  const handleSaveOverview = async () => {
    if (!serverName.trim()) return;
    setIsLoading(true);
    setFeedback(null);
    try {
      await serverApi.updateServer(currentServer.id, {
        name: serverName.trim(),
      });
      await loadMyServers();
      setFeedback({ type: "success", message: "Nome do servidor atualizado!" });
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: any) {
      setFeedback({ type: "error", message: err?.message || "Erro ao salvar." });
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Delete Server
  const handleDeleteServer = async () => {
    if (!isOwner) return;
    if (
      confirm(
        `Tem certeza que deseja excluir permanentemente o servidor "${currentServer.name}"? Esta ação não pode ser desfeita.`
      )
    ) {
      setIsLoading(true);
      try {
        await serverApi.deleteServer(currentServer.id);
        await loadMyServers();
        closeModal();
        selectServer(null);
      } catch (err: any) {
        setFeedback({ type: "error", message: err?.message || "Erro ao excluir." });
      } finally {
        setIsLoading(false);
      }
    }
  };

  // Handle Role Selection
  const handleSelectRole = (role: Role) => {
    setSelectedRole(role);
    setRoleName(role.name || "");
    setRoleColor(role.color || "#99aab5");
    setRolePermissions(role.permissions != null ? BigInt(role.permissions) : 0n);
    setIsCreatingRole(false);
    setFeedback(null);
  };

  // Handle Create New Role Mode
  const handleStartCreateRole = () => {
    setIsCreatingRole(true);
    setSelectedRole(null);
    setRoleName("Novo Cargo");
    setRoleColor("#6366f1");
    setRolePermissions(Permissions.SEND_MESSAGES | Permissions.CONNECT);
    setFeedback(null);
  };

  // Handle Save / Update Role
  const handleSaveRole = async () => {
    if (!roleName.trim()) return;
    setIsLoading(true);
    setFeedback(null);
    try {
      if (isCreatingRole) {
        const created = await roleApi.createRole(currentServer.id, {
          name: roleName.trim(),
          color: roleColor,
          permissions: Number(rolePermissions),
        });
        await refreshRoles();
        setIsCreatingRole(false);
        setSelectedRole(created);
        setFeedback({ type: "success", message: "Cargo criado com sucesso!" });
      } else if (selectedRole?.id) {
        const updated = await roleApi.updateRole(
          currentServer.id,
          selectedRole.id,
          {
            name: roleName.trim(),
            color: roleColor,
            permissions: Number(rolePermissions),
          }
        );
        await refreshRoles();
        setSelectedRole(updated);
        setFeedback({ type: "success", message: "Cargo atualizado com sucesso!" });
      }
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: any) {
      setFeedback({ type: "error", message: err?.message || "Erro ao salvar cargo." });
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Delete Role
  const handleDeleteRole = async (roleId: string) => {
    if (confirm("Tem certeza que deseja excluir este cargo?")) {
      setIsLoading(true);
      try {
        await roleApi.deleteRole(currentServer.id, roleId);
        await refreshRoles();
        setSelectedRole(roles.find((r) => r.id !== roleId) || null);
        setFeedback({ type: "success", message: "Cargo excluído!" });
      } catch (err: any) {
        setFeedback({ type: "error", message: err?.message || "Erro ao excluir cargo." });
      } finally {
        setIsLoading(false);
      }
    }
  };

  // Toggle single permission bit
  const handleTogglePermission = (flag: bigint) => {
    setRolePermissions((prev) => {
      const has = (prev & flag) === flag;
      return has ? prev & ~flag : prev | flag;
    });
  };

  // Channel deletion
  const handleDeleteChannel = async (channelId: string) => {
    if (confirm("Tem certeza que deseja excluir este canal?")) {
      try {
        await channelApi.deleteChannel(currentServer.id, channelId);
        await refreshChannels();
      } catch {}
    }
  };

  // Category deletion
  const handleDeleteCategory = async (catId: string) => {
    if (confirm("Tem certeza que deseja excluir esta categoria?")) {
      try {
        await channelApi.deleteCategory(currentServer.id, catId);
        await refreshCategories();
      } catch {}
    }
  };

  // Kick member
  const handleKickMember = async (userId: string) => {
    if (confirm("Deseja realmente expulsar este membro do servidor?")) {
      try {
        await serverApi.kickMember(currentServer.id, userId);
        await refreshMembers();
      } catch (err: any) {
        alert(err?.message || "Erro ao expulsar membro.");
      }
    }
  };

  // Ban member
  const handleBanMember = async (userId: string) => {
    const reason = prompt("Motivo do banimento (opcional):");
    if (reason !== null) {
      try {
        await serverApi.banMember(currentServer.id, userId, reason || undefined);
        await refreshMembers();
      } catch (err: any) {
        alert(err?.message || "Erro ao banir membro.");
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in select-none">
      <div className="glass-modal relative flex h-[640px] w-full max-w-5xl overflow-hidden rounded-2xl border border-zinc-800 shadow-2xl">
        {/* Left Sidebar */}
        <aside className="w-56 shrink-0 bg-[#090b10] p-4 border-r border-zinc-800/80 flex flex-col justify-between">
          <div className="space-y-6">
            <div>
              <h2 className="px-2 text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2 truncate">
                {currentServer.name}
              </h2>
              <div className="space-y-1">
                <button
                  onClick={() => setActiveTab("overview")}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    activeTab === "overview"
                      ? "bg-zinc-800 text-white font-semibold"
                      : "text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200"
                  }`}
                >
                  <Settings className="h-4 w-4 text-ion-400" />
                  <span>Visão Geral</span>
                </button>

                <button
                  onClick={() => setActiveTab("roles")}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    activeTab === "roles"
                      ? "bg-zinc-800 text-white font-semibold"
                      : "text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200"
                  }`}
                >
                  <Shield className="h-4 w-4 text-zinc-400" />
                  <span>Cargos & Permissões</span>
                </button>

                <button
                  onClick={() => setActiveTab("channels")}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    activeTab === "channels"
                      ? "bg-zinc-800 text-white font-semibold"
                      : "text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200"
                  }`}
                >
                  <Hash className="h-4 w-4 text-zinc-400" />
                  <span>Canais & Categorias</span>
                </button>

                <button
                  onClick={() => setActiveTab("members")}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    activeTab === "members"
                      ? "bg-zinc-800 text-white font-semibold"
                      : "text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200"
                  }`}
                >
                  <Users className="h-4 w-4 text-zinc-400" />
                  <span>Membros ({members.length})</span>
                </button>
              </div>
            </div>
          </div>

          {isOwner && (
            <button
              onClick={handleDeleteServer}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-rose-400 hover:bg-rose-500/10 transition-colors"
            >
              <Trash2 className="h-4 w-4" />
              <span>Excluir Servidor</span>
            </button>
          )}
        </aside>

        {/* Right Content Area */}
        <div className="flex flex-1 flex-col overflow-hidden bg-[#0d1017]">
          {/* Header */}
          <div className="flex h-12 items-center justify-between px-6 border-b border-zinc-800/80 shrink-0">
            <span className="font-semibold text-sm text-zinc-200">
              {activeTab === "overview" && "Configurações Gerais do Servidor"}
              {activeTab === "roles" && "Gerenciamento de Cargos e Permissões"}
              {activeTab === "channels" && "Estrutura de Canais"}
              {activeTab === "members" && "Membros do Servidor"}
            </span>
            <button
              onClick={closeModal}
              className="flex items-center gap-1.5 rounded-full p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors"
              title="Fechar (Esc)"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Feedback Alerts */}
          {feedback && (
            <div
              className={`mx-6 mt-4 flex items-center gap-2.5 rounded-lg p-3 text-xs ${
                feedback.type === "success"
                  ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400"
                  : "bg-rose-500/10 border border-rose-500/30 text-rose-400"
              }`}
            >
              {feedback.type === "success" ? (
                <Check className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {/* Overview Tab */}
            {activeTab === "overview" && (
              <div className="max-w-md space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                    Nome do Servidor
                  </label>
                  <input
                    type="text"
                    value={serverName}
                    maxLength={100}
                    onChange={(e) => setServerName(e.target.value)}
                    className="w-full rounded-lg border border-zinc-800 bg-[#12151f] px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-ion-500 focus:outline-none"
                  />
                </div>

                <div className="pt-2">
                  <button
                    onClick={handleSaveOverview}
                    disabled={isLoading || !serverName.trim()}
                    className="rounded-lg bg-ion-600 px-5 py-2 text-xs font-semibold text-white shadow-md shadow-ion-600/30 hover:bg-ion-500 disabled:opacity-50 transition-all"
                  >
                    Salvar Alterações
                  </button>
                </div>
              </div>
            )}

            {/* Roles Tab with Bitwise Permissions Picker */}
            {activeTab === "roles" && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 h-full">
                {/* Roles Sub-sidebar (4 cols) */}
                <div className="md:col-span-4 border-r border-zinc-800/80 pr-4 space-y-2">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                      Cargos
                    </span>
                    <button
                      onClick={handleStartCreateRole}
                      className="flex items-center gap-1 rounded-md bg-ion-600/20 px-2 py-1 text-[11px] font-semibold text-ion-400 hover:bg-ion-600/30"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Novo</span>
                    </button>
                  </div>

                  <div className="space-y-1 max-h-[440px] overflow-y-auto">
                    {roles.map((r) => {
                      const isSelected = selectedRole?.id === r.id && !isCreatingRole;
                      return (
                        <button
                          key={r.id}
                          onClick={() => handleSelectRole(r)}
                          className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                            isSelected
                              ? "bg-zinc-800 text-white"
                              : "text-zinc-300 hover:bg-zinc-800/40"
                          }`}
                        >
                          <div className="flex items-center gap-2 truncate">
                            <span
                              className="h-2.5 w-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: r.color || "#99aab5" }}
                            />
                            <span className="truncate">{r.name}</span>
                          </div>
                          {r.name === "@everyone" && (
                            <span className="text-[10px] text-zinc-500">Padrão</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Role Details & Permissions (8 cols) */}
                <div className="md:col-span-8 space-y-5 overflow-y-auto pr-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-white">
                      {isCreatingRole ? "Criar Novo Cargo" : `Editar Cargo: ${roleName}`}
                    </h3>

                    {!isCreatingRole && selectedRole && selectedRole.name !== "@everyone" && (
                      <button
                        onClick={() => selectedRole.id && handleDeleteRole(selectedRole.id)}
                        className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Excluir Cargo</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-400 mb-1">
                        Nome do Cargo
                      </label>
                      <input
                        type="text"
                        value={roleName}
                        onChange={(e) => setRoleName(e.target.value)}
                        className="w-full rounded-lg border border-zinc-800 bg-[#12151f] px-3 py-1.5 text-xs text-zinc-100 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-zinc-400 mb-1">
                        Cor do Cargo
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={roleColor}
                          onChange={(e) => setRoleColor(e.target.value)}
                          className="h-8 w-8 cursor-pointer rounded-md border-0 bg-transparent p-0"
                        />
                        <input
                          type="text"
                          value={roleColor}
                          onChange={(e) => setRoleColor(e.target.value)}
                          className="w-24 rounded-lg border border-zinc-800 bg-[#12151f] px-2 py-1.5 text-xs font-mono text-zinc-200 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Permissions Checkbox List */}
                  <div className="space-y-3 pt-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                      Permissões do Cargo
                    </div>

                    <div className="space-y-2">
                      {PERMISSION_LIST.map((p) => {
                        const isChecked = (rolePermissions & p.flag) === p.flag;
                        return (
                          <label
                            key={p.key}
                            className="flex items-start gap-3 rounded-lg bg-[#12151f] p-2.5 border border-zinc-800/80 cursor-pointer hover:border-zinc-700 transition-colors"
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleTogglePermission(p.flag)}
                              className="mt-0.5 h-4 w-4 rounded border-zinc-700 bg-zinc-900 text-ion-600 focus:ring-0"
                            />
                            <div className="flex-1">
                              <div className="text-xs font-semibold text-zinc-100">
                                {p.name}
                              </div>
                              <div className="text-[11px] text-zinc-400 leading-tight">
                                {p.description}
                              </div>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* Save Role Button */}
                  <div className="sticky bottom-0 bg-[#0d1017] pt-3 pb-1">
                    <button
                      onClick={handleSaveRole}
                      disabled={isLoading || !roleName.trim()}
                      className="rounded-lg bg-ion-600 px-5 py-2 text-xs font-semibold text-white shadow-md shadow-ion-600/30 hover:bg-ion-500 disabled:opacity-50 transition-all"
                    >
                      {isCreatingRole ? "Criar Cargo" : "Salvar Alterações do Cargo"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Channels & Categories Tab */}
            {activeTab === "channels" && (
              <div className="space-y-6 max-w-2xl">
                {/* Categories */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-3">
                    Categorias ({categories.length})
                  </h3>
                  <div className="space-y-2">
                    {categories.map((cat) => (
                      <div
                        key={cat.id}
                        className="flex items-center justify-between rounded-xl bg-[#12151f] p-3 border border-zinc-800/80"
                      >
                        <div className="flex items-center gap-2.5">
                          <Folder className="h-4 w-4 text-ion-400" />
                          <span className="text-xs font-bold text-zinc-200">
                            {cat.name}
                          </span>
                        </div>
                        <button
                          onClick={() => cat.id && handleDeleteCategory(cat.id)}
                          className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-500/20 hover:text-rose-400 transition-colors"
                          title="Excluir Categoria"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Channels */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-3">
                    Canais ({channels.length})
                  </h3>
                  <div className="space-y-2">
                    {channels.map((ch) => (
                      <div
                        key={ch.id}
                        className="flex items-center justify-between rounded-xl bg-[#12151f] p-3 border border-zinc-800/80"
                      >
                        <div className="flex items-center gap-2.5">
                          {ch.type === "VOICE" ? (
                            <Volume2 className="h-4 w-4 text-emerald-400" />
                          ) : (
                            <Hash className="h-4 w-4 text-zinc-400" />
                          )}
                          <span className="text-xs font-medium text-zinc-200">
                            {ch.name}
                          </span>
                        </div>
                        <button
                          onClick={() => ch.id && handleDeleteChannel(ch.id)}
                          className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-500/20 hover:text-rose-400 transition-colors"
                          title="Excluir Canal"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Members Tab with Kick and Ban */}
            {activeTab === "members" && (
              <div className="space-y-3 max-w-3xl">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                  Lista de Membros ({members.length})
                </h3>

                <div className="space-y-2">
                  {members.map((m) => {
                    const isMemberOwner = m.userId === currentServer.ownerId;
                    return (
                      <div
                        key={m.id}
                        className="flex items-center justify-between rounded-xl bg-[#12151f] p-3 border border-zinc-800/80"
                      >
                        <div className="flex items-center gap-3">
                          <UserAvatar
                            name={m.displayName || m.nickname || m.username}
                            size="md"
                          />
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-semibold text-zinc-100">
                                {m.displayName || m.nickname || m.username}
                              </span>
                              {isMemberOwner && (
                                <Crown className="h-3.5 w-3.5 text-amber-400" />
                              )}
                            </div>
                            <div className="text-[11px] text-zinc-400">
                              @{m.username}
                            </div>
                          </div>
                        </div>

                        {/* Mod Actions if not owner */}
                        {!isMemberOwner && (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => m.userId && handleKickMember(m.userId)}
                              className="rounded-lg bg-zinc-800 px-3 py-1 text-xs font-semibold text-zinc-300 hover:bg-zinc-700 transition-colors"
                            >
                              Expulsar
                            </button>
                            <button
                              onClick={() => m.userId && handleBanMember(m.userId)}
                              className="rounded-lg bg-rose-600/20 px-3 py-1 text-xs font-semibold text-rose-400 hover:bg-rose-600/30 transition-colors"
                            >
                              Banir
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
