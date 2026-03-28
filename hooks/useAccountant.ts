"use client";

import { useEffect } from "react";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { useNegocioStore } from "@/store/useNegocioStore";
import { useAuthStore } from "@/store/useAuthStore";
import api from "@/lib/axios";
import {
  MovimientoFinanciero,
  ReporteFinanciero,
  TipoCuenta,
  EstadoMovimiento,
} from "@/features/contable/types/activos.constans";
import { buildReportPayload } from "@/features/contable/utils/reportUtils";
import { useQuery, useQueryClient } from "@tanstack/react-query";

/**
 * Hook para gestionar movimientos contables segun el esquema unificado (Accountant.md)
 */
export function useAccountant(idReporte?: string) {
  const queryClient = useQueryClient();

  // --- QUERIES ---

  /**
   * Listar movimientos por tipo de cuenta y categoria (opcional)
   */
  const useMovements = (tipoCuenta?: TipoCuenta, categoria?: string) => {
    const queryKey = [
      "accountant",
      "movements",
      idReporte,
      tipoCuenta,
      categoria,
    ];
    const url = `/admin/reportes/${idReporte}/movimientos`;

    return useApiQuery<MovimientoFinanciero[]>(queryKey, url, {
      enabled: !!idReporte,
      params: { tipo_cuenta: tipoCuenta, categoria },
    });
  };

  /**
   * Obtener el reporte maestro consolidado
   */
  const useReporte = (options: { enabled?: boolean } = {}) => {
    // Obtenemos la farmacia directamente en el hook
    const selectedNegocio = useNegocioStore(
      (state: any) => state.selectedNegocio,
    );
    const companyName =
      useAuthStore((state) => state.profile?.name_group) || "Empresa Medicina";
    const farmaciaId =
      selectedNegocio?.id?.split(":")[1] || selectedNegocio?.id || "";

    const queryKey = ["accountant", "reporte", idReporte, farmaciaId];
    // Se concatena el id de la farmacia al final de la URL
    const baseUrl = `/admin/reportes/${idReporte}/consolidar/${farmaciaId}`;

    const query = useQuery<ReporteFinanciero>({
      queryKey: [...queryKey, "POST"],
      queryFn: async () => {
        const extractData = (response: any) =>
          response.data?.result || response.data?.data || response.data;

        try {
          const response = await api.post(baseUrl);
          return extractData(response);
        } catch (error: any) {
          if (error.response?.status !== 404) {
            throw error;
          }

          const payload = buildReportPayload(idReporte, companyName);
          if (!payload) {
            throw error;
          }

          await api.post("/admin/reportes", payload);
          const retryResponse = await api.post(baseUrl);
          return extractData(retryResponse);
        }
      },
      enabled:
        (options.enabled !== undefined ? options.enabled : true) &&
        !!idReporte &&
        !!farmaciaId,
      retry: false,
    });

    // Usar useEffect garantiza que atrapes el cambio reactivo de React Query
    useEffect(() => {
      console.log(`[useReporte] Evaluando idReporte:`, idReporte);
      if (query.data) {
        console.log(`[useReporte] DATOS CARGADOS DEL BACKEND:`, query.data);
      }
      if (query.error) {
        console.error(`[useReporte] LA PETICIÓN FALLÓ:`, query.error);
      }
    }, [query.data, query.error, idReporte]);

    return query;
  };

  // --- MUTATIONS ---

  /**
   * Registrar un nuevo movimiento financieron (Ingreso, Activo, Pasivo, etc)
   */
  const useCreateMovement = () => {
    return useApiMutation<MovimientoFinanciero>(
      "post",
      `/admin/reportes/${idReporte}/movimientos`,
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["accountant"] });
        },
      },
    );
  };

  /**
   * Abonar a una deuda (Pasivo)
   */
  const useAbonar = () => {
    return useApiMutation<MovimientoFinanciero>("post", "", {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["accountant"] });
      },
    });
  };

  /**
   * Actualizar estado de un movimiento manualmente
   */
  const useUpdateEstado = () => {
    return useApiMutation<MovimientoFinanciero>("patch", "", {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["accountant"] });
      },
    });
  };

  /**
   * Consolidar mes contable
   */
  const useConsolidar = () => {
    return useApiMutation<ReporteFinanciero>(
      "post",
      "", // Se debe pasar la URL en el mutate({ url: ... })
      {
        onSuccess: (data) => {
          console.log("[useConsolidar] Resultado de consolidación:", data);
          queryClient.invalidateQueries({ queryKey: ["accountant"] });
        },
        onError: (error: any) => {
          console.error(
            "[useConsolidar] Error en consolidación:",
            error?.response?.data || error?.message || error,
          );
        },
      },
    );
  };

  /**
   * Crear el reporte base (Abrir mes)
   */
  const useCreateBaseReport = () => {
    return useApiMutation<ReporteFinanciero>("post", "/admin/reportes", {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["accountant"] });
      },
    });
  };

  return {
    useMovements,
    useReporte,
    useCreateMovement,
    useAbonar,
    useUpdateEstado,
    useConsolidar,
    useCreateBaseReport,
  };
}
