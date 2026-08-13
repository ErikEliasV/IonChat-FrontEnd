"use client";

import React, { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { Radio } from "lucide-react";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isInitialized, initialize } = useAuthStore();

  const isAuthRoute =
    pathname === "/login" ||
    pathname === "/login/" ||
    pathname === "/register" ||
    pathname === "/register/";

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (isInitialized) {
      if (!isAuthenticated && !isAuthRoute) {
        router.replace("/login");
      } else if (isAuthenticated && isAuthRoute) {
        router.replace("/channels/@me");
      }
    }
  }, [isInitialized, isAuthenticated, isAuthRoute, router]);

  if (!isInitialized) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#090a0f] text-white">
        <div className="relative flex flex-col items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-ion-600 to-ion-400 shadow-xl shadow-ion-500/20 animate-pulse">
            <Radio className="h-8 w-8 text-white" />
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-ion-400 animate-ping" />
            <span className="text-sm font-medium tracking-wide text-zinc-400">
              Conectando ao IonChat...
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated && !isAuthRoute) {
    return null;
  }

  return <>{children}</>;
}
