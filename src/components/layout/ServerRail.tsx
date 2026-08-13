"use client";

import React, { useEffect } from "react";
import { useServerStore } from "@/stores/serverStore";
import { useUIStore } from "@/stores/uiStore";
import { Compass, Plus, Radio } from "lucide-react";

export function ServerRail() {
  const { servers, currentServerId, selectServer, loadMyServers } =
    useServerStore();
  const { openModal, setActiveTab } = useUIStore();

  useEffect(() => {
    loadMyServers();
  }, [loadMyServers]);

  const isHomeActive = !currentServerId || currentServerId === "@me";

  const handleHomeClick = () => {
    selectServer(null);
    setActiveTab("friends");
  };

  const handleServerClick = (serverId: string) => {
    selectServer(serverId);
    setActiveTab("chat");
  };

  return (
    <nav
      aria-label="Servidores"
      className="flex h-screen w-[72px] shrink-0 flex-col items-center bg-[#07080b] py-3 select-none"
    >
      {/* Home / Direct Messages button */}
      <div className="group relative flex items-center justify-center">
        {/* Left active pill */}
        <div
          className={`absolute left-0 w-1 rounded-r-full bg-white transition-all duration-200 ${
            isHomeActive
              ? "h-10 opacity-100"
              : "h-2 opacity-0 group-hover:h-5 group-hover:opacity-100"
          }`}
        />

        <button
          onClick={handleHomeClick}
          className={`flex h-12 w-12 items-center justify-center transition-all duration-200 ${
            isHomeActive
              ? "rounded-[16px] bg-gradient-to-tr from-ion-600 to-ion-400 text-white shadow-lg shadow-ion-500/25"
              : "rounded-[24px] bg-[#12141c] text-zinc-400 hover:rounded-[16px] hover:bg-ion-600 hover:text-white"
          }`}
          title="Início (Amigos)"
        >
          <Radio className="h-6 w-6" />
        </button>
      </div>

      {/* Divider */}
      <div className="my-2.5 h-[2px] w-8 rounded-full bg-zinc-800/80" />

      {/* Server List */}
      <div className="flex flex-1 w-full flex-col items-center space-y-2 overflow-y-auto no-scrollbar">
        {servers.map((server) => {
          const isActive = currentServerId === server.id;
          const initials = (server.name || "Servidor")
            .split(" ")
            .map((w) => w[0])
            .join("")
            .substring(0, 3)
            .toUpperCase();

          return (
            <div
              key={server.id}
              className="group relative flex items-center justify-center"
            >
              {/* Left active pill */}
              <div
                className={`absolute left-0 w-1 rounded-r-full bg-white transition-all duration-200 ${
                  isActive
                    ? "h-10 opacity-100"
                    : "h-2 opacity-0 group-hover:h-5 group-hover:opacity-100"
                }`}
              />

              <button
                onClick={() => server.id && handleServerClick(server.id)}
                className={`flex h-12 w-12 items-center justify-center overflow-hidden font-semibold transition-all duration-200 ${
                  isActive
                    ? "rounded-[16px] bg-ion-600 text-white shadow-lg shadow-ion-600/30"
                    : "rounded-[24px] bg-[#12141c] text-zinc-300 hover:rounded-[16px] hover:bg-ion-600 hover:text-white"
                }`}
                title={server.name}
              >
                {server.iconUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={server.iconUrl}
                    alt={server.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-xs font-bold">{initials}</span>
                )}
              </button>
            </div>
          );
        })}

        {/* Add Server Button */}
        <div className="group relative flex items-center justify-center">
          <button
            onClick={() => openModal("create-server")}
            className="flex h-12 w-12 items-center justify-center rounded-[24px] bg-[#12141c] text-emerald-400 transition-all duration-200 hover:rounded-[16px] hover:bg-emerald-600 hover:text-white"
            title="Criar um Servidor"
          >
            <Plus className="h-6 w-6" />
          </button>
        </div>

        {/* Join via Invite Code Button */}
        <div className="group relative flex items-center justify-center">
          <button
            onClick={() => openModal("join-server")}
            className="flex h-12 w-12 items-center justify-center rounded-[24px] bg-[#12141c] text-zinc-400 transition-all duration-200 hover:rounded-[16px] hover:bg-ion-600 hover:text-white"
            title="Entrar com Código de Convite"
          >
            <Compass className="h-5 w-5" />
          </button>
        </div>
      </div>
    </nav>
  );
}
