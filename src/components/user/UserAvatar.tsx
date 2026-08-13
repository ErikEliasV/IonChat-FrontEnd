import React from "react";
import type { UserStatus } from "@/types";

interface UserAvatarProps {
  src?: string | null;
  name?: string | null;
  status?: UserStatus | null;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
  showStatus?: boolean;
}

const sizeClasses = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
  xl: "h-20 w-20 text-2xl",
};

const statusDotSizes = {
  xs: "h-2 w-2 border",
  sm: "h-2.5 w-2.5 border-[1.5px]",
  md: "h-3.5 w-3.5 border-2",
  lg: "h-4 w-4 border-2",
  xl: "h-5 w-5 border-[3px]",
};

const statusColors: Record<UserStatus, string> = {
  ONLINE: "bg-emerald-500",
  IDLE: "bg-amber-500",
  DO_NOT_DISTURB: "bg-rose-500",
  INVISIBLE: "bg-zinc-500",
  OFFLINE: "bg-zinc-600",
};

export function UserAvatar({
  src,
  name = "User",
  status,
  size = "md",
  className = "",
  showStatus = true,
}: UserAvatarProps) {
  const initials = (name || "U")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  const statusColor = status ? statusColors[status] || statusColors.OFFLINE : null;

  return (
    <div className={`relative inline-flex shrink-0 ${className}`}>
      <div
        className={`flex items-center justify-center overflow-hidden rounded-full font-semibold text-white select-none ${sizeClasses[size]} ${
          src ? "bg-zinc-800" : "bg-gradient-to-tr from-ion-700 to-ion-500"
        }`}
      >
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={name || "Avatar"}
            className="h-full w-full object-cover"
          />
        ) : (
          <span>{initials}</span>
        )}
      </div>

      {showStatus && statusColor && (
        <span
          className={`absolute right-0 bottom-0 rounded-full border-[#090a0f] ${statusDotSizes[size]} ${statusColor}`}
          title={status || "Offline"}
        />
      )}
    </div>
  );
}
