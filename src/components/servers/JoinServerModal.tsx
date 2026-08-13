"use client";

import React, { useState } from "react";
import { useServerStore } from "@/stores/serverStore";
import { useUIStore } from "@/stores/uiStore";
import { serverApi } from "@/lib/api/client";
import { X, Compass, Loader2, AlertCircle } from "lucide-react";

export function JoinServerModal() {
  const { closeModal, setActiveTab } = useUIStore();
  const { loadMyServers, selectServer } = useServerStore();

  const [inviteCode, setInviteCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = inviteCode.trim().replace(/^.*\/invite\//, "");
    if (!cleanCode) {
      setError("Por favor, digite o código ou link de convite.");
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const joined = await serverApi.joinViaInvite(cleanCode);
      await loadMyServers();
      closeModal();
      if (joined.id) {
        await selectServer(joined.id);
        setActiveTab("chat");
      }
    } catch (err: any) {
      setError(err?.message || "Código de convite inválido ou expirado.");
    } finally {
      setIsLoading(false);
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

        <div className="mb-5 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 text-white shadow-lg shadow-emerald-500/25">
            <Compass className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold text-white">Entrar em um Servidor</h2>
          <p className="mt-1 text-xs text-zinc-400">
            Digite um código ou link de convite para ingressar em uma comunidade existente.
          </p>
        </div>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-lg bg-rose-500/10 border border-rose-500/30 p-3 text-xs text-rose-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="invite-code"
              className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5"
            >
              Código de Convite ou Link
            </label>
            <input
              id="invite-code"
              type="text"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
              placeholder="Ex: ion.chat/invite/ab12cd34 ou ab12cd34"
              required
              autoFocus
              className="w-full rounded-xl border border-zinc-800 bg-[#12151f] px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-ion-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={closeModal}
              className="rounded-lg px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white"
            >
              Voltar
            </button>
            <button
              type="submit"
              disabled={!inviteCode.trim() || isLoading}
              className="flex items-center justify-center rounded-lg bg-emerald-600 px-5 py-2 text-xs font-semibold text-white shadow-md shadow-emerald-600/30 hover:bg-emerald-500 disabled:opacity-50 transition-all"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Entrando...
                </>
              ) : (
                "Entrar no Servidor"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
