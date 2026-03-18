import { useAuthStore } from "@/store/useAuthStore";

export const useContablePermissions = () => {
  const profile = useAuthStore((state: any) => state.profile);
  const permits = profile?.permits || [];

  const userRole = profile?.role?.toLowerCase();
  const isSuperAdmin = userRole === "superadmin";
  const isAdminRole = userRole === "admin";

  const hasAdminPermit = permits.some(
    (p: string) => p.toLowerCase() === "admin",
  );
  const hasAdministrativoPermit = permits.some(
    (p: string) => p.toLowerCase() === "administrativo",
  );
  const hasContablePermit = permits.some(
    (p: string) => p.toLowerCase() === "contable",
  );
  const hasGestionPermit = permits.some(
    (p: string) => p.toLowerCase() === "gestion",
  );

  // El usuario puede CREAR si es Admin o Administrativo
  const canCreateInAccounting =
    isSuperAdmin || isAdminRole || hasAdminPermit || hasAdministrativoPermit;

  // El usuario es SOLO LECTURA si tiene permit contable y NO tiene permisos de creación
  const isReadOnly = hasContablePermit && !canCreateInAccounting;

  // Solo Admin y Administrativo pueden cambiar de vista
  const canToggleView = canCreateInAccounting || hasGestionPermit;

  // Solo Admin puede gestionar usuarios
  const canManageUsers = isSuperAdmin || isAdminRole || hasAdminPermit;

  // Lógica de visibilidad de tabs en el Navbar
  const showGestionTab =
    isSuperAdmin || isAdminRole || hasAdminPermit || hasGestionPermit;
  const showAdminTab =
    isSuperAdmin || isAdminRole || hasAdminPermit || hasAdministrativoPermit;
  const showSeniatTab =
    isSuperAdmin ||
    isAdminRole ||
    hasAdminPermit ||
    permits.some((p: string) => p.toLowerCase() === "seniat");

  // El tab contable se muestra para quienes tienen el permiso contable
  const showContableTab = hasContablePermit;

  return {
    permits,
    isSuperAdmin,
    isAdmin: isAdminRole || hasAdminPermit,
    isReadOnly,
    canCreateInAccounting,
    canToggleView,
    canManageUsers,
    showGestionTab,
    showAdminTab,
    showContableTab,
    showSeniatTab,
  };
};
