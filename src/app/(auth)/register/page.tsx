"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { Eye, EyeOff, Lock, Mail, Radio, User, AlertCircle, Loader2 } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const { register, isLoading, error, clearError } = useAuthStore();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    clearError();

    if (username.trim().length < 3 || username.trim().length > 32) {
      setLocalError("O nome de usuário deve ter entre 3 e 32 caracteres.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setLocalError("Por favor, digite um e-mail válido.");
      return;
    }
    if (password.length < 8) {
      setLocalError("A senha deve ter pelo menos 8 caracteres.");
      return;
    }
    if (password !== confirmPassword) {
      setLocalError("As senhas não coincidem.");
      return;
    }

    try {
      await register({
        username: username.trim(),
        email: email.trim(),
        password,
      });
      router.replace("/channels/@me");
    } catch {
      // Handled by store
    }
  };

  const displayError = localError || error;

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#090a0f] p-4 text-zinc-100">
      {/* Ambient background glows */}
      <div className="pointer-events-none absolute -top-40 -right-40 h-96 w-96 rounded-full bg-ion-600/15 blur-[128px]" />
      <div className="pointer-events-none absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-purple-600/15 blur-[128px]" />

      {/* Card Container */}
      <div className="glass-modal relative w-full max-w-md rounded-2xl p-8 shadow-2xl transition-all duration-300">
        {/* Header */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-ion-600 to-ion-400 shadow-lg shadow-ion-500/25">
            <Radio className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Criar uma conta
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Junte-se ao IonChat e conecte-se com sua comunidade.
          </p>
        </div>

        {/* Error Alert */}
        {displayError && (
          <div className="mb-5 flex items-center gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-400">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{displayError}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label
              htmlFor="username"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-300"
            >
              Nome de Usuário
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-400">
                <User className="h-4 w-4" />
              </div>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="seu_usuario"
                autoComplete="username"
                required
                className="w-full rounded-lg border border-zinc-800 bg-[#0d1017] py-2.5 pr-4 pl-10 text-sm text-white placeholder-zinc-500 transition-colors focus:border-ion-500 focus:bg-[#10141f] focus:ring-1 focus:ring-ion-500"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-300"
            >
              E-mail
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-400">
                <Mail className="h-4 w-4" />
              </div>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nome@exemplo.com"
                autoComplete="email"
                required
                className="w-full rounded-lg border border-zinc-800 bg-[#0d1017] py-2.5 pr-4 pl-10 text-sm text-white placeholder-zinc-500 transition-colors focus:border-ion-500 focus:bg-[#10141f] focus:ring-1 focus:ring-ion-500"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-300"
            >
              Senha
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-400">
                <Lock className="h-4 w-4" />
              </div>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 8 caracteres"
                autoComplete="new-password"
                required
                className="w-full rounded-lg border border-zinc-800 bg-[#0d1017] py-2.5 pr-11 pl-10 text-sm text-white placeholder-zinc-500 transition-colors focus:border-ion-500 focus:bg-[#10141f] focus:ring-1 focus:ring-ion-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-zinc-400 hover:text-zinc-200"
                tabIndex={-1}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-300"
            >
              Confirmar Senha
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-400">
                <Lock className="h-4 w-4" />
              </div>
              <input
                id="confirmPassword"
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repita sua senha"
                autoComplete="new-password"
                required
                className="w-full rounded-lg border border-zinc-800 bg-[#0d1017] py-2.5 pr-4 pl-10 text-sm text-white placeholder-zinc-500 transition-colors focus:border-ion-500 focus:bg-[#10141f] focus:ring-1 focus:ring-ion-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="mt-2 flex w-full items-center justify-center rounded-lg bg-gradient-to-r from-ion-600 to-ion-500 py-3 text-sm font-semibold text-white shadow-lg shadow-ion-600/30 transition-all hover:from-ion-500 hover:to-ion-400 hover:shadow-ion-500/40 active:scale-[0.99] disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Cadastrando...
              </>
            ) : (
              "Criar Conta"
            )}
          </button>
        </form>

        {/* Footer Link */}
        <div className="mt-6 text-center text-sm text-zinc-400">
          Já possui uma conta?{" "}
          <Link
            href="/login"
            className="font-medium text-ion-400 hover:text-ion-300 hover:underline"
          >
            Entrar
          </Link>
        </div>
      </div>
    </div>
  );
}
