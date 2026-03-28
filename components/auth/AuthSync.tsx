"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { useAuthStore } from "@/store/useAuthStore";
import { useNegocioStore } from "@/store/useNegocioStore";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useViewStore } from "@/store/useViewStore";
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
  const setNegocios = useNegocioStore((state: any) => state.setNegocios);
  const setSelectedNegocio = useNegocioStore(
    (state: any) => state.setSelectedNegocio,
  );
  const clearNegocios = useNegocioStore((state: any) => state.clearNegocios);
  const setView = useViewStore((state: any) => state.setView);

  useEffect(() => {
    // Si no se ha hidratado Zustand o NextAuth está cargando, esperamos.
    if (!isHydrated || status === "loading") return;

    if (status === "authenticated" && session?.user) {
      const storedProfile = useAuthStore.getState().profile;
      const sessUser = session.user as any;

      const sessionEmail = sessUser.email;
      const sessionGroupId = sessUser.id_group;
      const sessPharmacies = sessUser.pharmacies || [];
      const sessPermits = sessUser.permits || [];

      // Evaluación de sincronización: detectamos si hay cambios en los datos clave, incluyendo permisos
      const needsSync =
        !storedProfile ||
        storedProfile.email !== sessionEmail ||
        storedProfile.id_group !== sessionGroupId ||
        storedProfile.name_group !== sessUser.name_group ||
        JSON.stringify(storedProfile.permits) !== JSON.stringify(sessPermits);

      if (needsSync) {
        console.log("[AuthSync] Profile Sync Data:", {
          storedEmail: storedProfile?.email,
          sessionEmail,
          storedGroupId: storedProfile?.id_group,
          sessionGroupId,
          storedPermits: storedProfile?.permits,
          sessPermits,
          role: sessUser.role,
        });
        console.log("[AuthSync] Sincronizando perfil y permisos detectados.");

        // Si el correo cambió, es un usuario distinto; limpiamos farmacias viejas
        if (!storedProfile || storedProfile.email !== sessionEmail) {
          clearPharmacies();
        }

        setProfile({
          id: sessUser.id || "",
          name: sessUser.name || "",
          email: sessionEmail || "",
          role: sessUser.role || "",
          permits: sessPermits,
          id_group: sessionGroupId || "",
          id_user: sessUser.id_user || "",
          image: sessUser.image || "",
          name_group: sessUser.name_group || "",
        });

        // --- Lógica de Selección de Vista Automática (Solo al inicio) ---
        const currentViewInStore = useViewStore.getState().view;
        // Solo cambiamos automáticamente si no hay un perfil previo (inicio de sesión limpio)
        // o si los permisos cambiaron radicalmente y la vista actual ya no es válida.
        if (!storedProfile) {
          if (sessPermits.includes("Admin")) {
            setView("OPERATIVA");
          } else if (
            sessPermits.includes("Gestion y Contable") ||
            sessPermits.includes("Contable") ||
            sessPermits.includes("Administrativo")
          ) {
            setView("CONTABLE");
          } else if (sessPermits.includes("Gestion")) {
            setView("OPERATIVA");
          }
        }
      }

      // --- Lógica de Farmacias ---
      const effectiveGroupId = sessionGroupId || storedProfile?.id_group;

      if (sessPharmacies.length > 0) {
        setPharmacies(sessPharmacies);
        setNegocios(sessPharmacies);
        if (!usePharmacyStore.getState().selectedPharmacy) {
          setSelectedPharmacy(sessPharmacies[0]);
        }
        if (!useNegocioStore.getState().selectedNegocio) {
          setSelectedNegocio(sessPharmacies[0]);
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
                setNegocios(adapted);
                if (!usePharmacyStore.getState().selectedPharmacy) {
                  setSelectedPharmacy(adapted[0]);
                }
                if (!useNegocioStore.getState().selectedNegocio) {
                  setSelectedNegocio(adapted[0]);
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
      clearNegocios();
    }
  }, [
    session,
    status,
    isHydrated,
    setProfile,
    clearAuth,
    setPharmacies,
    setSelectedPharmacy,
    clearPharmacies,
    setNegocios,
    setSelectedNegocio,
    clearNegocios,
  ]);

  return null;
}
