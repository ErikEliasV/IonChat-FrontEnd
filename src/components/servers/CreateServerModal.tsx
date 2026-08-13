"use client";

import React, { useState } from "react";
import { useServerStore } from "@/stores/serverStore";
import { useUIStore } from "@/stores/uiStore";
import { serverApi } from "@/lib/api/client";
import { X, Radio, Loader2, AlertCircle } from "lucide-react";

export function CreateServerModal() {
  const { closeModal, setActiveTab } = useUIStore();
  const { loadMyServers, selectServer } = useServerStore();

  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("O nome do servidor deve ter pelo menos 2 caracteres.");
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const created = await serverApi.createServer({ name: name.trim() });
      await loadMyServers();
      closeModal();
      if (created.id) {
        await selectServer(created.id);
        setActiveTab("chat");
      }
    } catch (err: any) {
      setError(err?.message || "Erro ao criar servidor.");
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
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-ion-600 to-ion-400 text-white shadow-lg shadow-ion-500/25">
            <Radio className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold text-white">Criar um Servidor</h2>
          <p className="mt-1 text-xs text-zinc-400">
            Seu servidor é onde você e seus amigos podem conversar e interagir por voz.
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
              htmlFor="server-name"
              className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5"
            >
              Nome do Servidor
            </label>
            <input
              id="server-name"
              type="text"
              value={name}
              maxLength={100}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Servidor do Erik"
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
              disabled={!name.trim() || isLoading}
              className="flex items-center justify-center rounded-lg bg-ion-600 px-5 py-2 text-xs font-semibold text-white shadow-md shadow-ion-600/30 hover:bg-ion-500 disabled:opacity-50 transition-all"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Criando...
                </>
              ) : (
                "Criar"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
