"use client";

import { useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { useAuthStore } from "@/store/useAuthStore";
import { usePharmacyStore } from "@/store/usePharmaciesStore";

export default function AuthSync() {
  const { data: session, status } = useSession();
  const setProfile = useAuthStore((state) => state.setProfile);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const profile = useAuthStore((state) => state.profile);
  const isHydrated = useAuthStore((state) => state.isHydrated);

  const setPharmacies = usePharmacyStore((state: any) => state.setPharmacies);
  const setSelectedPharmacy = usePharmacyStore(
    (state: any) => state.setSelectedPharmacy,
  );
  const selectedPharmacy = usePharmacyStore(
    (state: any) => state.selectedPharmacy,
  );

  // 1. Sincronizacion inicial desde NextAuth
  useEffect(() => {
    if (!isHydrated || status === "loading") {
      return;
    }

    if (status === "authenticated" && session?.user) {
      const storedProfile = useAuthStore.getState().profile;
      const sessPharmacies = (session.user as any).pharmacies || [];

      // Sincronizar Perfil
      if (!storedProfile || storedProfile.email !== session.user.email) {
        setProfile({
          id: session.user.id || "",
          name: session.user.name || "",
          email: session.user.email || "",
          role: (session.user as any).role || "",
          id_group: (session.user as any).id_group || "",
          id_user: (session.user as any).id_user || "",
          image: session.user.image || "",
          name_group: (session.user as any).name_group || "",
        });
      }

      // Sincronizar Farmacias del Grupo
      if (sessPharmacies.length > 0) {
        setPharmacies(sessPharmacies);

        // Si no hay farmacia seleccionada, poner la primera por defecto
        if (!selectedPharmacy) {
          setSelectedPharmacy(sessPharmacies[0]);
        }
      }
    } else if (status === "unauthenticated") {
      clearAuth();
    }
  }, [
    session,
    status,
    setProfile,
    clearAuth,
    isHydrated,
    setPharmacies,
    setSelectedPharmacy,
    selectedPharmacy,
  ]);

  return null;
}
