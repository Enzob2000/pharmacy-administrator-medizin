"use client";

import { usePathname } from "next/navigation";
import { useNegocioStore } from "@/store/useNegocioStore";
import { useViewStore } from "@/store/useViewStore";
import { useApiQuery } from "@/hooks/useApi";
import { getReportId } from "@/features/contable/utils/reportUtils";
import { useEffect, useMemo } from "react";

/**
 * Hook centralizado para la sincronización y creación automática de reportes.
 * Utiliza un GET proactivo que, gracias al interceptor de Axios,
 * dispara la creación del reporte en el backend si este no existe (404).
 */
export function useReportSync() {
  const pathname = usePathname();
  const selectedNegocio = useNegocioStore((s) => s.selectedNegocio);
  const view = useViewStore((s) => s.view);

  // Determinar si estamos en una ruta que requiere sincronización de reporte
  // Normalmente son todas las que cuelgan del módulo contable
  const isContableRoute = useMemo(() => {
    const contablePaths = [
      "/inventario",
      "/cajas",
      "/cuentas",
      "/bancos",
      "/activos-intangibles",
      "/constitucion",
      "/garantia",
      "/activos-corrientes",
      "/activos-tangibles",
      "/activos-depreciables",
      "/pasivo",
      "/servicio-pagar",
      "/sueldos",
      "/provisiones",
      "/retenciones",
      "/impuestos-por-pagar",
      "/prestaciones-sociales",
      "/utilidades",
      "/capital-negocio",
      "/reserva-legal",
      "/resultados-anteriores",
      "/otros-ingresos",
      "/descuentos",
      "/costos",
      "/gastos-administrativos",
      "/gastos-bancarios",
      "/mantenimiento",
      "/servicios",
      "/honorarios",
    ];
    return contablePaths.some((path) => pathname.includes(path));
  }, [pathname]);

  const shouldSyncReport = isContableRoute || view === "ADMINISTRATIVO";

  const idReporte = useMemo(
    () => getReportId(selectedNegocio?.id),
    [selectedNegocio?.id],
  );

  // Hacemos una consulta GET de existencia para activar el interceptor 404 -> POST -> retry.
  const { data, isLoading, error } = useApiQuery(
    ["accountant", "report-sync", idReporte],
    `/admin/reportes/${idReporte}`,
    {
      enabled: shouldSyncReport && !!idReporte,
      retry: false,
    },
  );

  useEffect(() => {
    if (shouldSyncReport && selectedNegocio) {
      console.log(
        `[useReportSync] Verificando reporte para el periodo actual: ${idReporte}`,
      );
    }
  }, [shouldSyncReport, idReporte, selectedNegocio]);

  

  return {
    idReporte,
    isLoading,
    error,
    isSyncing: isLoading && shouldSyncReport,
  };
}
