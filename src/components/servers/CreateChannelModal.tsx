"use client";

import React, { useState } from "react";
import { useServerStore } from "@/stores/serverStore";
import { useUIStore } from "@/stores/uiStore";
import { channelApi } from "@/lib/api/client";
import { X, Hash, Volume2, Loader2, AlertCircle } from "lucide-react";
import type { ChannelType } from "@/types";

export function CreateChannelModal() {
  const { closeModal, modalData } = useUIStore();
  const { currentServerId, categories, refreshChannels, selectChannel } =
    useServerStore();

  const serverId = modalData?.serverId || currentServerId;
  const initialCategoryId = modalData?.categoryId || "";

  const [name, setName] = useState("");
  const [type, setType] = useState<ChannelType>("TEXT");
  const [categoryId, setCategoryId] = useState(initialCategoryId);
  const [topic, setTopic] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serverId) return;

    const cleanName = name
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-_]/g, "");

    if (!cleanName) {
      setError("Por favor, digite um nome válido para o canal.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const created = await channelApi.createChannel(serverId, {
        name: cleanName,
        type,
        categoryId: categoryId || undefined,
        topic: topic.trim() || undefined,
      });

      await refreshChannels();
      closeModal();
      if (created.id) {
        selectChannel(created.id);
      }
    } catch (err: any) {
      setError(err?.message || "Erro ao criar canal.");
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

        <h2 className="text-lg font-bold text-white mb-1">Criar Canal</h2>
        <p className="text-xs text-zinc-400 mb-4">
          Escolha o tipo de canal e configure as opções.
        </p>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-lg bg-rose-500/10 border border-rose-500/30 p-3 text-xs text-rose-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Channel Type Selector */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-2">
              Tipo de Canal
            </label>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setType("TEXT")}
                className={`flex w-full items-center gap-3 rounded-xl p-3 text-left border transition-colors ${
                  type === "TEXT"
                    ? "bg-zinc-800/80 border-ion-500 text-white"
                    : "bg-[#12151f] border-zinc-800 text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200"
                }`}
              >
                <Hash className="h-5 w-5 text-zinc-300" />
                <div>
                  <div className="text-sm font-semibold">Texto</div>
                  <div className="text-[11px] text-zinc-400">
                    Poste mensagens, imagens e links.
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setType("VOICE")}
                className={`flex w-full items-center gap-3 rounded-xl p-3 text-left border transition-colors ${
                  type === "VOICE"
                    ? "bg-zinc-800/80 border-ion-500 text-white"
                    : "bg-[#12151f] border-zinc-800 text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200"
                }`}
              >
                <Volume2 className="h-5 w-5 text-emerald-400" />
                <div>
                  <div className="text-sm font-semibold">Voz & Vídeo</div>
                  <div className="text-[11px] text-zinc-400">
                    Converse por voz, vídeo e compartilhe sua tela.
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Channel Name */}
          <div>
            <label
              htmlFor="channel-name"
              className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5"
            >
              Nome do Canal
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-400">
                {type === "VOICE" ? (
                  <Volume2 className="h-4 w-4" />
                ) : (
                  <Hash className="h-4 w-4" />
                )}
              </div>
              <input
                id="channel-name"
                type="text"
                value={name}
                maxLength={100}
                onChange={(e) => setName(e.target.value)}
                placeholder="novo-canal"
                required
                autoFocus
                className="w-full rounded-xl border border-zinc-800 bg-[#12151f] py-2.5 pr-4 pl-9 text-sm text-zinc-100 placeholder-zinc-500 focus:border-ion-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Category Selector */}
          {categories.length > 0 && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                Categoria (Opcional)
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-[#12151f] px-3.5 py-2 text-sm text-zinc-200 focus:border-ion-500 focus:outline-none"
              >
                <option value="">Sem categoria</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Topic (optional) */}
          {type === "TEXT" && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                Tópico do Canal (Opcional)
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Ex: Discussões gerais sobre o projeto"
                className="w-full rounded-xl border border-zinc-800 bg-[#12151f] px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-ion-500 focus:outline-none"
              />
            </div>
          )}

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={closeModal}
              className="rounded-lg px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white"
            >
              Cancelar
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
                "Criar Canal"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
