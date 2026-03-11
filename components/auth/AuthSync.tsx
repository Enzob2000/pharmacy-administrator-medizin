"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { useAuthStore } from "@/store/useAuthStore";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { clearAllStores } from "@/lib/clearAllStores";
import api from "@/lib/axios";

export default function AuthSync() {
  const { data: session, status } = useSession();
  const setProfile = useAuthStore((state: any) => state.setProfile);
  const clearAuth = useAuthStore((state: any) => state.clearAuth);
  const isHydrated = useAuthStore((state: any) => state.isHydrated);

  const setPharmacies = usePharmacyStore((state: any) => state.setPharmacies);
  const setSelectedPharmacy = usePharmacyStore(
    (state: any) => state.setSelectedPharmacy,
  );
  const clearPharmacies = usePharmacyStore(
    (state: any) => state.clearPharmacies,
  );

  useEffect(() => {
    if (!isHydrated || status === "loading") return;

    if (status === "authenticated" && session?.user) {
      const storedProfile = useAuthStore.getState().profile;
      const sessUser = session.user as any;

      const sessionEmail = sessUser.email;
      const sessionGroupId = sessUser.id_group;
      const sessPharmacies = sessUser.pharmacies || [];

      // Only sync if the profile changed (new user or first login)
      if (!storedProfile || storedProfile.email !== sessionEmail) {
        console.log(
          "[AuthSync] Nuevo usuario detectado, sincronizando perfil.",
        );
        clearPharmacies();
        setProfile({
          id: sessUser.id || "",
          name: sessUser.name || "",
          email: sessionEmail || "",
          role: sessUser.role || "",
          id_group: sessionGroupId || "",
          id_user: sessUser.id_user || "",
          image: sessUser.image || "",
          name_group: sessUser.name_group || "",
        });
      }

      // Sync pharmacies
      const effectiveGroupId = sessionGroupId || storedProfile?.id_group;

      if (sessPharmacies.length > 0) {
        setPharmacies(sessPharmacies);
        if (!usePharmacyStore.getState().selectedPharmacy) {
          setSelectedPharmacy(sessPharmacies[0]);
        }
      } else if (effectiveGroupId) {
        const currentInStore = usePharmacyStore.getState().pharmacies;
        if (currentInStore.length === 0) {
          const fetchPharmacies = async () => {
            try {
              const response = await api.get(
                `/admin/Pharmacy/searchpharmacyforgroup/${effectiveGroupId}`,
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
              console.error("[AuthSync] Error en fetchPharmacies:", err);
            }
          };
          fetchPharmacies();
        }
      }
    } else if (status === "unauthenticated") {
      clearAuth();
      clearPharmacies();
    }
  }, [
    session,
    status,
    setProfile,
    clearAuth,
    isHydrated,
    setPharmacies,
    setSelectedPharmacy,
    clearPharmacies,
  ]);

  return null;
}
