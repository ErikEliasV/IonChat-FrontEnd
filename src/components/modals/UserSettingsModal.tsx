"use client";

import React, { useState, useRef } from "react";
import { useAuthStore } from "@/stores/authStore";
import { useUIStore } from "@/stores/uiStore";
import { userApi } from "@/lib/api/client";
import { UserAvatar } from "@/components/user/UserAvatar";
import {
  Camera,
  Image as ImageIcon,
  LogOut,
  Mic,
  Shield,
  Sliders,
  User,
  Volume2,
  X,
  Check,
  Loader2,
  AlertCircle,
} from "lucide-react";
import type { UserStatus } from "@/types";

type SettingsTab = "profile" | "account" | "voice";

export function UserSettingsModal() {
  const { user, setUser, logout, updateStatus } = useAuthStore();
  const { closeModal } = useUIStore();

  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");

  // Profile Form State
  const [displayName, setDisplayName] = useState(user?.displayName || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [status, setStatus] = useState<UserStatus>(user?.status || "ONLINE");

  // Avatar & Banner upload previews
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(
    user?.avatarUrl || null
  );

  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(
    user?.bannerUrl || null
  );

  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  // Handle avatar file selection
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setErrorMessage("A imagem de avatar deve ter no máximo 5MB.");
        return;
      }
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle banner file selection
  const handleBannerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setErrorMessage("A imagem de banner deve ter no máximo 10MB.");
        return;
      }
      setBannerFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setBannerPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      // 1. Upload Avatar if changed
      if (avatarFile) {
        await userApi.uploadAvatar(avatarFile);
      }

      // 2. Upload Banner if changed
      if (bannerFile) {
        await userApi.uploadBanner(bannerFile);
      }

      // 3. Update Status if changed
      if (status !== user?.status) {
        await updateStatus(status);
      }

      // 4. Update Profile Text
      const updatedProfile = await userApi.updateMyProfile({
        displayName: displayName.trim(),
        bio: bio.trim(),
      });

      setUser(updatedProfile);
      setSuccessMessage("Perfil atualizado com sucesso!");
      setAvatarFile(null);
      setBannerFile(null);
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      setErrorMessage(err?.message || "Erro ao salvar perfil.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    closeModal();
    await logout();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in select-none">
      <div className="glass-modal relative flex h-[620px] w-full max-w-4xl overflow-hidden rounded-2xl border border-zinc-800 shadow-2xl">
        {/* Left Settings Sidebar */}
        <aside className="w-56 shrink-0 bg-[#090b10] p-4 border-r border-zinc-800/80 flex flex-col justify-between">
          <div className="space-y-6">
            <div>
              <h2 className="px-2 text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2">
                Configurações de Usuário
              </h2>
              <div className="space-y-1">
                <button
                  onClick={() => setActiveTab("profile")}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    activeTab === "profile"
                      ? "bg-zinc-800 text-white font-semibold"
                      : "text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200"
                  }`}
                >
                  <User className="h-4 w-4 text-ion-400" />
                  <span>Meu Perfil</span>
                </button>

                <button
                  onClick={() => setActiveTab("account")}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    activeTab === "account"
                      ? "bg-zinc-800 text-white font-semibold"
                      : "text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200"
                  }`}
                >
                  <Shield className="h-4 w-4 text-zinc-400" />
                  <span>Minha Conta</span>
                </button>

                <button
                  onClick={() => setActiveTab("voice")}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    activeTab === "voice"
                      ? "bg-zinc-800 text-white font-semibold"
                      : "text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200"
                  }`}
                >
                  <Sliders className="h-4 w-4 text-zinc-400" />
                  <span>Voz & Vídeo</span>
                </button>
              </div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-rose-400 hover:bg-rose-500/10 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span>Sair da Conta</span>
          </button>
        </aside>

        {/* Right Settings Content Area */}
        <div className="flex flex-1 flex-col overflow-hidden bg-[#0d1017]">
          {/* Header Bar */}
          <div className="flex h-12 items-center justify-between px-6 border-b border-zinc-800/80 shrink-0">
            <span className="font-semibold text-sm text-zinc-200">
              {activeTab === "profile" && "Meu Perfil"}
              {activeTab === "account" && "Minha Conta"}
              {activeTab === "voice" && "Configurações de Voz & Vídeo"}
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
          {errorMessage && (
            <div className="mx-6 mt-4 flex items-center gap-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 p-3 text-xs text-rose-400">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="mx-6 mt-4 flex items-center gap-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-3 text-xs text-emerald-400">
              <Check className="h-4 w-4 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Content Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {activeTab === "profile" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Form: Inputs and Uploads (7 cols) */}
                <div className="lg:col-span-7 space-y-4">
                  {/* Display Name */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                      Nome de Exibição
                    </label>
                    <input
                      type="text"
                      value={displayName}
                      maxLength={64}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder={user?.username || "Seu nome"}
                      className="w-full rounded-lg border border-zinc-800 bg-[#12151f] px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-ion-500 focus:outline-none"
                    />
                  </div>

                  {/* Bio */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                      Sobre Mim (Bio)
                    </label>
                    <textarea
                      value={bio}
                      maxLength={500}
                      rows={3}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Conte um pouco sobre você..."
                      className="w-full resize-none rounded-lg border border-zinc-800 bg-[#12151f] px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-ion-500 focus:outline-none"
                    />
                  </div>

                  {/* Status Selection */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                      Status Manual
                    </label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as UserStatus)}
                      className="w-full rounded-lg border border-zinc-800 bg-[#12151f] px-3.5 py-2 text-sm text-zinc-100 focus:border-ion-500 focus:outline-none"
                    >
                      <option value="ONLINE">🟢 Online</option>
                      <option value="IDLE">🟡 Ausente</option>
                      <option value="DO_NOT_DISTURB">🔴 Não Perturbe</option>
                      <option value="INVISIBLE">⚪ Invisível</option>
                    </select>
                  </div>

                  {/* Image Upload Buttons */}
                  <div className="pt-2 flex items-center gap-3">
                    <input
                      type="file"
                      ref={avatarInputRef}
                      onChange={handleAvatarChange}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => avatarInputRef.current?.click()}
                      className="flex items-center gap-2 rounded-lg bg-zinc-800 px-3.5 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 transition-colors"
                    >
                      <Camera className="h-4 w-4 text-ion-400" />
                      <span>Trocar Avatar</span>
                    </button>

                    <input
                      type="file"
                      ref={bannerInputRef}
                      onChange={handleBannerChange}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => bannerInputRef.current?.click()}
                      className="flex items-center gap-2 rounded-lg bg-zinc-800 px-3.5 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 transition-colors"
                    >
                      <ImageIcon className="h-4 w-4 text-ion-400" />
                      <span>Trocar Banner</span>
                    </button>
                  </div>

                  {/* Save Button */}
                  <div className="pt-4">
                    <button
                      onClick={handleSaveProfile}
                      disabled={isSaving}
                      className="flex items-center justify-center gap-2 rounded-lg bg-ion-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-ion-600/30 hover:bg-ion-500 transition-all disabled:opacity-50"
                    >
                      {isSaving ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Salvando...</span>
                        </>
                      ) : (
                        <span>Salvar Alterações</span>
                      )}
                    </button>
                  </div>
                </div>

                {/* Right Preview Card (5 cols) */}
                <div className="lg:col-span-5 flex flex-col">
                  <div className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2">
                    Pré-visualização do Perfil
                  </div>

                  {/* Profile Card Preview */}
                  <div className="w-full rounded-2xl overflow-hidden bg-[#141722] border border-zinc-800 shadow-xl">
                    {/* Banner Preview */}
                    <div className="relative h-24 w-full bg-gradient-to-r from-ion-700 to-indigo-800 overflow-hidden">
                      {bannerPreview && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={bannerPreview}
                          alt="Banner Preview"
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>

                    {/* Avatar and Body */}
                    <div className="relative px-4 pt-0 pb-5">
                      <div className="-mt-10 mb-3 inline-block rounded-full border-4 border-[#141722] bg-[#141722]">
                        <UserAvatar
                          src={avatarPreview}
                          name={displayName || user?.username}
                          status={status}
                          size="xl"
                        />
                      </div>

                      <div className="space-y-1">
                        <h3 className="font-bold text-lg text-white">
                          {displayName || user?.displayName || user?.username}
                        </h3>
                        <p className="text-xs font-medium text-zinc-400">
                          @{user?.username}
                        </p>
                      </div>

                      {bio && (
                        <div className="mt-3 rounded-lg bg-zinc-900/60 p-2.5 text-xs text-zinc-300 border border-zinc-800/60 whitespace-pre-wrap">
                          {bio}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "account" && (
              <div className="max-w-lg space-y-4">
                <div className="rounded-xl bg-[#12151f] p-4 border border-zinc-800 space-y-3">
                  <div>
                    <span className="text-xs text-zinc-400">Nome de Usuário</span>
                    <p className="font-medium text-sm text-white">@{user?.username}</p>
                  </div>
                  <div>
                    <span className="text-xs text-zinc-400">ID de Usuário</span>
                    <p className="font-mono text-xs text-zinc-400 truncate">{user?.id}</p>
                  </div>
                  <div>
                    <span className="text-xs text-zinc-400">Membro desde</span>
                    <p className="text-xs text-zinc-300">
                      {new Date(user?.createdAt || Date.now()).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "voice" && (
              <div className="max-w-lg space-y-5">
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                      Dispositivo de Entrada (Microfone)
                    </label>
                    <div className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-[#12151f] px-3 py-2 text-sm text-zinc-200">
                      <Mic className="h-4 w-4 text-ion-400" />
                      <span>Microfone Padrão do Sistema</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                      Dispositivo de Saída (Alto-falante / Fone)
                    </label>
                    <div className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-[#12151f] px-3 py-2 text-sm text-zinc-200">
                      <Volume2 className="h-4 w-4 text-ion-400" />
                      <span>Alto-falantes / Fones Padrão</span>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-zinc-900/50 p-4 border border-zinc-800 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                    <Check className="h-4 w-4" />
                    <span>Supressão de Ruído & Cancelamento de Eco Nativos Ativados</span>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    O IonChat utiliza os filtros de áudio WebRTC nativos de alta fidelidade
                    para garantir comunicação limpa e sem latência.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
