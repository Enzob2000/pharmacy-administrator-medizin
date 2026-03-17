"use client";

import { useAuthStore } from "@/store/useAuthStore";
import { useViewStore } from "@/store/useViewStore";

export function useContablePermissions() {
  const profile = useAuthStore((s) => s.profile);
  const { view } = useViewStore();

  // Si no hay perfil, asumimos sin permisos (o solo lectura por seguridad)
  if (!profile) return { canManage: false, isReadOnly: true };

  // Los permisos suelen venir como strings en un array.
  // El usuario menciona "permit contable".
  const permits = profile.permits || [];

  // Si el usuario tiene permit "contable" pero NO tiene "admin" o "operativa", es solo lectura.
  // O más simplemente, definimos quién puede gestionar:
  const isSuperAdmin = profile.role === "SUPER_ADMIN";
  const hasAdminPermit =
    permits.includes("admin") || permits.includes("gerente");
  const hasContablePermit = permits.includes("contable");

  // El usuario dice: "si el usuario es de permit contable... es solo vista"
  // Interpretamos que si tiene "contable" pero no permisos administrativos superiores, es solo lectura.
  const canManage = isSuperAdmin || hasAdminPermit;
  const isReadOnly = hasContablePermit && !canManage;

  return {
    canManage: isSuperAdmin || hasAdminPermit,
    isReadOnly,
    permits,
    role: profile.role,
  };
}
