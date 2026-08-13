"use client";

import React from "react";
import { Users } from "lucide-react";

export function FriendsView() {
  return (
    <div className="flex h-full flex-col p-6 text-zinc-300">
      <div className="flex items-center gap-3 border-b border-zinc-800 pb-4">
        <Users className="h-6 w-6 text-ion-400" />
        <h2 className="text-xl font-bold text-white">Amigos</h2>
      </div>
      <div className="flex flex-1 items-center justify-center text-zinc-500 text-sm">
        Painel de Amigos do IonChat
      </div>
    </div>
  );
}
