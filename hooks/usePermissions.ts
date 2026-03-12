import { useAuthStore } from "@/store/useAuthStore";

export const usePermissions = () => {
  const profile = useAuthStore((state: any) => state.profile);
  const permits = profile?.permits || [];

  const isAdmin = permits.includes("Admin");
  const isAdministrativo = permits.includes("Administrativo");
  const isContable =
    permits.includes("Contable") || permits.includes("Gestion y Contable");
  const isGestion = permits.includes("Gestion");

  // El usuario puede crear en contabilidad si es Admin o Administrativo
  const canCreateInAccounting = isAdmin || isAdministrativo;

  // Solo Admin y Administrativo pueden cambiar de vista
  const canToggleView = isAdmin || isAdministrativo;

  // Solo Admin puede gestionar usuarios
  const canManageUsers = isAdmin;

  // Lógica de visibilidad de tabs en el Navbar
  const showGestionTab = isAdmin || permits.includes("Gestion");
  const showAdminTab = isAdmin || permits.includes("Administrativo");
  const showSeniatTab = isAdmin || permits.includes("Seniat");

  // "Eso de contable no" para Admin.
  // Si no es Admin ni Administrativo, pero tiene Contable, se muestra.
  const showContableTab =
    !isAdmin &&
    !permits.includes("Administrativo") &&
    (permits.includes("Contable") || permits.includes("Gestion y Contable"));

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
