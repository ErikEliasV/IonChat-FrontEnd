"use client";

import React, { useState, useEffect } from "react";
import { useUIStore } from "@/stores/uiStore";
import { serverApi } from "@/lib/api/client";
import { X, Copy, Check, UserPlus, Loader2, AlertCircle } from "lucide-react";
import type { Invite } from "@/types";

export function InviteModal() {
  const { closeModal, modalData } = useUIStore();
  const serverId = modalData?.serverId;

  const [invite, setInvite] = useState<Invite | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [maxUses, setMaxUses] = useState<number>(0); // 0 = unlimited
  const [expireHours, setExpireHours] = useState<number>(24); // 24h default

  const generateInvite = async () => {
    if (!serverId) return;
    setIsLoading(true);
    setError(null);
    try {
      let expiresAt: string | undefined = undefined;
      if (expireHours > 0) {
        const expDate = new Date(Date.now() + expireHours * 60 * 60 * 1000);
        expiresAt = expDate.toISOString();
      }

      const res = await serverApi.createInvite(serverId, {
        maxUses: maxUses > 0 ? maxUses : undefined,
        expiresAt,
      });
      setInvite(res);
    } catch (err: any) {
      setError(err?.message || "Erro ao gerar link de convite.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    generateInvite();
  }, [serverId]);

  const inviteLink = invite?.code
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/invite/${invite.code}`
    : "";

  const handleCopy = () => {
    if (!invite?.code) return;
    navigator.clipboard.writeText(invite.code);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2500);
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

        <div className="mb-4">
          <div className="flex items-center gap-2.5 text-white font-bold text-lg mb-1">
            <UserPlus className="h-5 w-5 text-ion-400" />
            <h3>Convidar amigos para o servidor</h3>
          </div>
          <p className="text-xs text-zinc-400">
            Envie este link para um amigo para permitir a entrada imediata neste servidor.
          </p>
        </div>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-lg bg-rose-500/10 border border-rose-500/30 p-3 text-xs text-rose-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Copy Box */}
        <div className="space-y-3">
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
            Link de Convite
          </label>
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                readOnly
                value={isLoading ? "Gerando código..." : inviteLink || invite?.code || ""}
                className="w-full rounded-xl border border-zinc-800 bg-[#12151f] px-3.5 py-2.5 text-xs font-mono text-zinc-200 focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={handleCopy}
              disabled={isLoading || !invite?.code}
              className={`flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all ${
                isCopied
                  ? "bg-emerald-600 text-white"
                  : "bg-ion-600 text-white shadow-md shadow-ion-600/30 hover:bg-ion-500"
              }`}
            >
              {isCopied ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Copiar</span>
                </>
              )}
            </button>
          </div>

          <div className="text-[11px] text-zinc-500">
            Código: <span className="font-mono text-zinc-300">{invite?.code || "..."}</span>
          </div>
        </div>

        {/* Settings Options */}
        <div className="mt-5 pt-4 border-t border-zinc-800/80 grid grid-cols-2 gap-3 text-xs">
          <div>
            <label className="block text-zinc-400 mb-1">Expira em</label>
            <select
              value={expireHours}
              onChange={(e) => setExpireHours(Number(e.target.value))}
              className="w-full rounded-lg border border-zinc-800 bg-[#12151f] px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none"
            >
              <option value={1}>1 hora</option>
              <option value={6}>6 horas</option>
              <option value={24}>1 dia</option>
              <option value={168}>7 dias</option>
              <option value={0}>Nunca</option>
            </select>
          </div>

          <div>
            <label className="block text-zinc-400 mb-1">Usos Máximos</label>
            <select
              value={maxUses}
              onChange={(e) => setMaxUses(Number(e.target.value))}
              className="w-full rounded-lg border border-zinc-800 bg-[#12151f] px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none"
            >
              <option value={0}>Sem limite</option>
              <option value={1}>1 uso</option>
              <option value={5}>5 usos</option>
              <option value={25}>25 usos</option>
              <option value={100}>100 usos</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={generateInvite}
            disabled={isLoading}
            className="text-xs text-ion-400 hover:underline"
          >
            Gerar novo link com estas opções
          </button>
        </div>
      </div>
    </div>
  );
}
