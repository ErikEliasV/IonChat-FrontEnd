"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";

export default function RootPage() {
  const router = useRouter();
  const { isAuthenticated, isInitialized } = useAuthStore();

  useEffect(() => {
    if (isInitialized) {
      if (isAuthenticated) {
        router.replace("/channels/@me");
      } else {
        router.replace("/login");
      }
    }
  }, [isAuthenticated, isInitialized, router]);

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-[#090a0f]">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-ion-500 border-t-transparent" />
    </div>
  );
}
