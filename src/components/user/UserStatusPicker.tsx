"use client";

import React from "react";
import { useAuthStore } from "@/stores/authStore";
import type { UserStatus } from "@/types";
import { Check } from "lucide-react";

interface StatusOption {
  status: UserStatus;
  label: string;
  description: string;
  color: string;
}

const statusOptions: StatusOption[] = [
  {
    status: "ONLINE",
    label: "Online",
    description: "Você está disponível para conversar.",
    color: "bg-emerald-500",
  },
  {
    status: "IDLE",
    label: "Ausente",
    description: "Longe do computador ou ocupado.",
    color: "bg-amber-500",
  },
  {
    status: "DO_NOT_DISTURB",
    label: "Não Perturbe",
    description: "Não receberá notificações sonoras.",
    color: "bg-rose-500",
  },
  {
    status: "INVISIBLE",
    label: "Invisível",
    description: "Apareça como offline, mas acesse normalmente.",
    color: "bg-zinc-500",
  },
];

interface UserStatusPickerProps {
  onClose: () => void;
}

export function UserStatusPicker({ onClose }: UserStatusPickerProps) {
  const { user, updateStatus } = useAuthStore();
  const currentStatus = user?.status || "ONLINE";

  const handleSelect = async (status: UserStatus) => {
    await updateStatus(status);
    onClose();
  };

  return (
    <div className="glass-modal absolute bottom-16 left-2 z-50 w-64 rounded-xl p-2 shadow-2xl border border-zinc-800 animate-scale-in">
      <div className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
        Definir Status
      </div>
      <div className="space-y-1">
        {statusOptions.map((opt) => {
          const isSelected = currentStatus === opt.status;
          return (
            <button
              key={opt.status}
              onClick={() => handleSelect(opt.status)}
              className={`flex w-full items-center justify-between rounded-lg p-2 text-left transition-colors ${
                isSelected
                  ? "bg-zinc-800/80 text-white"
                  : "text-zinc-300 hover:bg-zinc-800/50 hover:text-white"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className={`h-3 w-3 rounded-full ${opt.color} shrink-0`} />
                <div>
                  <div className="text-xs font-medium">{opt.label}</div>
                  <div className="text-[10px] text-zinc-400 leading-tight">
                    {opt.description}
                  </div>
                </div>
              </div>
              {isSelected && <Check className="h-3.5 w-3.5 text-ion-400 shrink-0" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
