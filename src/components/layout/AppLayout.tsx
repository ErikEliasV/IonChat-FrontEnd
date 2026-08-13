"use client";

import React from "react";
import { ServerRail } from "./ServerRail";
import { ChannelSidebar } from "./ChannelSidebar";
import { MemberList } from "./MemberList";
import { MainContentHeader } from "./MainContentHeader";

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#090a0f] text-zinc-100">
      {/* Coluna 1: Rail de Servidores */}
      <ServerRail />

      {/* Coluna 2: Sidebar de Canais */}
      <ChannelSidebar />

      {/* Coluna 3 + 4: Área Principal com Header + Conteúdo + Lista de Membros */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <MainContentHeader />
        <div className="flex flex-1 overflow-hidden">
          {/* Conteúdo Principal (Chat ou Amigos ou Voice Stage) */}
          <main className="flex flex-1 flex-col overflow-hidden bg-[#0e1118]">
            {children}
          </main>

          {/* Coluna 4: Lista de Membros (à direita) */}
          <MemberList />
        </div>
      </div>
    </div>
  );
}
