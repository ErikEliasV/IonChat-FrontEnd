"use client";

import React, { useState, useEffect } from "react";
import { useAuthStore } from "@/stores/authStore";
import { useUIStore, type FriendsTab } from "@/stores/uiStore";
import { friendApi } from "@/lib/api/client";
import { UserAvatar } from "@/components/user/UserAvatar";
import {
  Ban,
  Check,
  Clock,
  Loader2,
  Search,
  UserCheck,
  UserPlus,
  Users,
  X,
  AlertCircle,
} from "lucide-react";
import type { Friendship, UserProfile } from "@/types";

export function FriendsView() {
  const { user } = useAuthStore();
  const { friendsTab, setFriendsTab } = useUIStore();

  const [friends, setFriends] = useState<Friendship[]>([]);
  const [pendingSent, setPendingSent] = useState<Friendship[]>([]);
  const [pendingReceived, setPendingReceived] = useState<Friendship[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Search filter
  const [searchQuery, setSearchQuery] = useState("");

  // Add friend input
  const [targetUserId, setTargetUserId] = useState("");
  const [isSendingRequest, setIsSendingRequest] = useState(false);
  const [addFeedback, setAddFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const loadAllFriendsData = async () => {
    setIsLoading(true);
    try {
      const [friendsRes, sentRes, receivedRes] = await Promise.all([
        friendApi.getFriends().catch(() => []),
        friendApi.getPendingSent().catch(() => []),
        friendApi.getPendingReceived().catch(() => []),
      ]);
      setFriends(friendsRes);
      setPendingSent(sentRes);
      setPendingReceived(receivedRes);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAllFriendsData();
  }, []);

  const handleSendFriendRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUserId.trim()) return;

    setIsSendingRequest(true);
    setAddFeedback(null);
    try {
      await friendApi.sendRequest(targetUserId.trim());
      setAddFeedback({
        type: "success",
        message: "Pedido de amizade enviado com sucesso!",
      });
      setTargetUserId("");
      await loadAllFriendsData();
    } catch (err: any) {
      setAddFeedback({
        type: "error",
        message: err?.message || "Erro ao enviar pedido de amizade. Verifique o ID do usuário.",
      });
    } finally {
      setIsSendingRequest(false);
    }
  };

  const handleAcceptRequest = async (friendshipId: string) => {
    try {
      await friendApi.acceptRequest(friendshipId);
      await loadAllFriendsData();
    } catch {}
  };

  const handleDeclineRequest = async (friendshipId: string) => {
    try {
      await friendApi.declineRequest(friendshipId);
      await loadAllFriendsData();
    } catch {}
  };

  const handleCancelSent = async (friendshipId: string) => {
    try {
      await friendApi.cancelRequest(friendshipId);
      await loadAllFriendsData();
    } catch {}
  };

  const handleBlockUser = async (userId: string) => {
    try {
      await friendApi.blockUser(userId);
      await loadAllFriendsData();
    } catch {}
  };

  const handleUnblockUser = async (userId: string) => {
    try {
      await friendApi.unblockUser(userId);
      await loadAllFriendsData();
    } catch {}
  };

  // Helper to extract the other user in a friendship
  const getOtherUser = (friendship: Friendship): UserProfile | undefined => {
    if (friendship.requester?.id === user?.id) {
      return friendship.addressee;
    }
    return friendship.requester;
  };

  // Filter friends according to active tab
  const getDisplayedFriends = () => {
    let list: { friendship: Friendship; otherUser: UserProfile | undefined }[] = [];

    if (friendsTab === "online") {
      list = friends
        .map((f) => ({ friendship: f, otherUser: getOtherUser(f) }))
        .filter(
          (item) =>
            item.otherUser?.status === "ONLINE" ||
            item.otherUser?.status === "IDLE" ||
            item.otherUser?.status === "DO_NOT_DISTURB"
        );
    } else if (friendsTab === "all") {
      list = friends.map((f) => ({
        friendship: f,
        otherUser: getOtherUser(f),
      }));
    } else if (friendsTab === "blocked") {
      list = friends
        .filter((f) => f.status === "BLOCKED")
        .map((f) => ({ friendship: f, otherUser: getOtherUser(f) }));
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((item) => {
        const u = item.otherUser;
        return (
          u?.username?.toLowerCase().includes(q) ||
          u?.displayName?.toLowerCase().includes(q)
        );
      });
    }

    return list;
  };

  const pendingReceivedCount = pendingReceived.length;
  const displayedList = getDisplayedFriends();

  return (
    <div className="flex h-full flex-1 flex-col bg-[#0e1118] text-zinc-100 select-none">
      {/* Top Header Tabs */}
      <div className="flex h-14 items-center justify-between border-b border-zinc-800/80 px-6 shrink-0">
        <div className="flex items-center gap-1.5 overflow-x-auto text-sm font-medium">
          <div className="flex items-center gap-2 pr-4 text-zinc-300 font-semibold border-r border-zinc-800">
            <Users className="h-5 w-5 text-ion-400" />
            <span>Amigos</span>
          </div>

          <button
            onClick={() => setFriendsTab("online")}
            className={`rounded-lg px-3 py-1.5 transition-colors ${
              friendsTab === "online"
                ? "bg-zinc-800 text-white"
                : "text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200"
            }`}
          >
            Disponível
          </button>

          <button
            onClick={() => setFriendsTab("all")}
            className={`rounded-lg px-3 py-1.5 transition-colors ${
              friendsTab === "all"
                ? "bg-zinc-800 text-white"
                : "text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200"
            }`}
          >
            Todos
          </button>

          <button
            onClick={() => setFriendsTab("pending")}
            className={`relative rounded-lg px-3 py-1.5 transition-colors ${
              friendsTab === "pending"
                ? "bg-zinc-800 text-white"
                : "text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200"
            }`}
          >
            <span>Pendentes</span>
            {pendingReceivedCount > 0 && (
              <span className="ml-1.5 rounded-full bg-rose-500 px-1.5 py-0.2 text-[10px] font-bold text-white">
                {pendingReceivedCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setFriendsTab("blocked")}
            className={`rounded-lg px-3 py-1.5 transition-colors ${
              friendsTab === "blocked"
                ? "bg-zinc-800 text-white"
                : "text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200"
            }`}
          >
            Bloqueados
          </button>

          <button
            onClick={() => setFriendsTab("add")}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-colors font-semibold ${
              friendsTab === "add"
                ? "bg-emerald-600/90 text-white"
                : "bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30"
            }`}
          >
            <UserPlus className="h-4 w-4" />
            <span>Adicionar Amigo</span>
          </button>
        </div>
      </div>

      {/* Main Body */}
      <div className="flex-1 overflow-y-auto p-6">
        {friendsTab === "add" ? (
          /* Add Friend Form View */
          <div className="max-w-xl space-y-6">
            <div>
              <h2 className="text-base font-bold text-white uppercase tracking-wide">
                Adicionar Amigo
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Você pode adicionar amigos usando o ID de usuário do IonChat.
              </p>
            </div>

            <form onSubmit={handleSendFriendRequest} className="space-y-4">
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={targetUserId}
                  onChange={(e) => setTargetUserId(e.target.value)}
                  placeholder="Insira o UUID ou identificador do usuário..."
                  className="w-full rounded-xl border border-zinc-800 bg-[#12151f] px-4 py-3 text-sm text-zinc-100 placeholder-zinc-500 focus:border-ion-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!targetUserId.trim() || isSendingRequest}
                  className="absolute right-2 rounded-lg bg-ion-600 px-4 py-1.5 text-xs font-semibold text-white shadow-md shadow-ion-600/20 hover:bg-ion-500 transition-all disabled:opacity-40"
                >
                  {isSendingRequest ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Enviar Pedido"
                  )}
                </button>
              </div>

              {addFeedback && (
                <div
                  className={`flex items-center gap-2 rounded-lg p-3 text-xs ${
                    addFeedback.type === "success"
                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                      : "bg-rose-500/10 text-rose-400 border border-rose-500/30"
                  }`}
                >
                  {addFeedback.type === "success" ? (
                    <Check className="h-4 w-4 shrink-0" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0" />
                  )}
                  <span>{addFeedback.message}</span>
                </div>
              )}
            </form>
          </div>
        ) : friendsTab === "pending" ? (
          /* Pending Requests View */
          <div className="space-y-6 max-w-2xl">
            {/* Received Requests */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-3">
                Recebidos — {pendingReceived.length}
              </h3>
              {pendingReceived.length === 0 ? (
                <p className="text-xs text-zinc-500 italic">
                  Nenhum pedido de amizade pendente recebido.
                </p>
              ) : (
                <div className="space-y-2">
                  {pendingReceived.map((req) => (
                    <div
                      key={req.id}
                      className="flex items-center justify-between rounded-xl bg-[#12151f] p-3 border border-zinc-800/80 hover:border-zinc-700 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <UserAvatar
                          src={req.requester?.avatarUrl}
                          name={req.requester?.displayName || req.requester?.username}
                          status={req.requester?.status}
                          size="md"
                        />
                        <div>
                          <div className="text-sm font-semibold text-zinc-100">
                            {req.requester?.displayName || req.requester?.username}
                          </div>
                          <div className="text-xs text-zinc-400">
                            @{req.requester?.username} • Pedido de amizade recebido
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => req.id && handleAcceptRequest(req.id)}
                          className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600 hover:text-white transition-colors"
                          title="Aceitar"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => req.id && handleDeclineRequest(req.id)}
                          className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-600/20 text-rose-400 hover:bg-rose-600 hover:text-white transition-colors"
                          title="Recusar"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Sent Requests */}
            <div className="pt-4 border-t border-zinc-800/80">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-3">
                Enviados — {pendingSent.length}
              </h3>
              {pendingSent.length === 0 ? (
                <p className="text-xs text-zinc-500 italic">
                  Nenhum pedido de amizade pendente enviado.
                </p>
              ) : (
                <div className="space-y-2">
                  {pendingSent.map((req) => (
                    <div
                      key={req.id}
                      className="flex items-center justify-between rounded-xl bg-[#12151f] p-3 border border-zinc-800/80 hover:border-zinc-700 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <UserAvatar
                          src={req.addressee?.avatarUrl}
                          name={req.addressee?.displayName || req.addressee?.username}
                          status={req.addressee?.status}
                          size="md"
                        />
                        <div>
                          <div className="text-sm font-semibold text-zinc-100">
                            {req.addressee?.displayName || req.addressee?.username}
                          </div>
                          <div className="text-xs text-zinc-400">
                            @{req.addressee?.username} • Pedido enviado
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => req.id && handleCancelSent(req.id)}
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-800 text-zinc-400 hover:bg-rose-600/20 hover:text-rose-400 transition-colors"
                        title="Cancelar Pedido"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Online / All / Blocked Friends List */
          <div className="space-y-4 max-w-3xl">
            {/* Search Input */}
            <div className="relative">
              <Search className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 h-full w-8 text-zinc-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar amigos..."
                className="w-full rounded-xl border border-zinc-800/80 bg-[#12151f] py-2.5 pr-4 pl-10 text-sm text-zinc-100 placeholder-zinc-500 focus:border-ion-500 focus:outline-none"
              />
            </div>

            <div className="text-xs font-bold uppercase tracking-wider text-zinc-400 pt-2">
              {friendsTab === "online" && `Disponíveis — ${displayedList.length}`}
              {friendsTab === "all" && `Todos os Amigos — ${displayedList.length}`}
              {friendsTab === "blocked" && `Bloqueados — ${displayedList.length}`}
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-12 text-zinc-500">
                <Loader2 className="h-6 w-6 animate-spin text-ion-500" />
              </div>
            ) : displayedList.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center text-zinc-500">
                <Users className="h-12 w-12 text-zinc-600 mb-3" />
                <p className="text-sm font-medium">Nenhum amigo encontrado nesta categoria.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {displayedList.map(({ friendship, otherUser }) => {
                  const targetId = otherUser?.id;
                  if (!otherUser || !targetId) return null;
                  return (
                    <div
                      key={friendship.id}
                      className="group flex items-center justify-between rounded-xl bg-[#12151f] p-3 border border-zinc-800/80 hover:border-zinc-700 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <UserAvatar
                          src={otherUser.avatarUrl}
                          name={otherUser.displayName || otherUser.username}
                          status={otherUser.status}
                          size="md"
                        />
                        <div>
                          <div className="text-sm font-semibold text-zinc-100">
                            {otherUser.displayName || otherUser.username}
                          </div>
                          <div className="text-xs text-zinc-400">
                            @{otherUser.username} • {otherUser.status || "Offline"}
                          </div>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-2">
                        {friendsTab === "blocked" ? (
                          <button
                            onClick={() => handleUnblockUser(targetId)}
                            className="rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 transition-colors"
                          >
                            Desbloquear
                          </button>
                        ) : (
                          <button
                            onClick={() => handleBlockUser(targetId)}
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-800 text-zinc-400 hover:bg-rose-500/20 hover:text-rose-400 transition-colors"
                            title="Bloquear Usuário"
                          >
                            <Ban className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
