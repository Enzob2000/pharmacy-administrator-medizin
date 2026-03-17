"use client";

import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import {
  MovimientoFinanciero,
  ReporteFinanciero,
  TipoCuenta,
  EstadoMovimiento,
} from "../types/activos.constans";
import { useQueryClient } from "@tanstack/react-query";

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
  const useReporte = () => {
    return useApiQuery<ReporteFinanciero>(
      ["accountant", "reporte", idReporte],
      `/admin/reportes/${idReporte}`,
      { enabled: !!idReporte },
    );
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
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["accountant"] });
        },
      },
    );
  };

  return {
    useMovements,
    useReporte,
    useCreateMovement,
    useAbonar,
    useUpdateEstado,
    useConsolidar,
  };
}
