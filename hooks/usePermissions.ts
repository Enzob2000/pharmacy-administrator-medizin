import { useAuthStore } from "@/store/useAuthStore";

export const usePermissions = () => {
  const profile = useAuthStore((state: any) => state.profile);
  const permits = profile?.permits || [];

  const isAdmin =
    profile?.role === "admin" ||
    profile?.role === "superAdmin" ||
    permits.includes("Admin") ||
    permits.includes("superAdmin");

  const isAdministrativo = permits.includes("Administrativo");
  const isContable =
    permits.includes("Contable") || permits.includes("Gestion y Contable");
  const isGestion = permits.includes("Gestion");

  // El usuario puede crear en contabilidad si es Admin, Administrativo, o tiene ambos (Gestión y Administrativo)
  // Según lo solicitado: "admin y esos en conjunto de los que tienen gestion y administrativo o administrativo"
  const canCreateInAccounting =
    isAdmin || isAdministrativo || (isGestion && isAdministrativo);

  // Solo Admin y Administrativo pueden cambiar de vista
  const canToggleView = isAdmin || isAdministrativo || isGestion;

  // Solo Admin puede gestionar usuarios
  const canManageUsers = isAdmin;

  // Lógica de visibilidad de tabs en el Navbar
  const showGestionTab = isAdmin || isGestion;
  const showAdminTab = isAdmin || isAdministrativo;
  const showSeniatTab = isAdmin || permits.includes("Seniat");

  // El tab contable NO se muestra para Admin ni para Administrativo (ellos usan el tab Admin)
  // Se muestra para usuarios que son exclusivamente Contables
  const showContableTab = !isAdmin && !isAdministrativo && isContable;

  return {
    permits,
    isAdmin,
    isAdministrativo,
    isContable,
    isGestion,
    canCreateInAccounting,
    canToggleView,
    canManageUsers,
    showGestionTab,
    showAdminTab,
    showContableTab,
    showSeniatTab,
  };
};
