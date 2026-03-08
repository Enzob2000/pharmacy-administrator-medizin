"use client";

import { useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { useAuthStore } from "@/store/useAuthStore";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import api from "@/lib/axios";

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
      const groupId = (session.user as any).id_group || storedProfile?.id_group;
      const currentPharmacies = usePharmacyStore.getState().pharmacies;

      if (sessPharmacies.length > 0) {
        setPharmacies(sessPharmacies);
        if (!selectedPharmacy) {
          setSelectedPharmacy(sessPharmacies[0]);
        }
      } else if (groupId && currentPharmacies.length === 0) {
        // FALLBACK: Buscar farmacias por API cuando la sesión no las incluye
        // (ej: incógnito, sesión existente antes del cambio, etc.)
        console.log(
          "[AuthSync] Fallback: buscando farmacias por API para grupo:",
          groupId,
        );
        const fetchPharmacies = async () => {
          try {
            const response = await api.get(
              `/admin/Pharmacy/searchpharmacyforgroup/${groupId}`,
            );
            const data =
              response.data?.result || response.data?.data || response.data;
            if (Array.isArray(data) && data.length > 0) {
              const adapted = data.map((p: any) => ({
                id: p.id_pharmacy || p.id,
                name: p.name,
              }));
              setPharmacies(adapted);
              if (!usePharmacyStore.getState().selectedPharmacy) {
                setSelectedPharmacy(adapted[0]);
              }
            }
          } catch (err) {
            console.error("[AuthSync] Error al recuperar farmacias:", err);
          }
        };
        fetchPharmacies();
      }
    } else if (status === "unauthenticated") {
      clearAuth();
      return;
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
