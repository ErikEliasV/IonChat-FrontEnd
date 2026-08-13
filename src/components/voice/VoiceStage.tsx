"use client";

import React from "react";
import { Volume2 } from "lucide-react";

export function VoiceStage() {
  return (
    <div className="flex h-full flex-col p-6 text-zinc-300">
      <div className="flex items-center gap-3 border-b border-zinc-800 pb-4">
        <Volume2 className="h-6 w-6 text-emerald-400" />
        <h2 className="text-xl font-bold text-white">Canal de Voz</h2>
      </div>
      <div className="flex flex-1 items-center justify-center text-zinc-500 text-sm">
        Estágio de Voz e Vídeo
      </div>
    </div>
  );
}
