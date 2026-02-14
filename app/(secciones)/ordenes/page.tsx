"use client";
import { useState, useCallback, useMemo } from "react";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import DashboardLayout from "@/components/ui/layout/layout";
import {
  COLUMNS,
  Ordenes,
  FILTER_CONFIG,
} from "../../../features/ordenes/types/ordenes.constants";
import { FilterGeneral } from "@/components/shared/dataTable/FilterGeneral";
import { OrdenesDetailModal } from "../../../features/ordenes/components/OrdenesDetailModal";

import { useApiQuery } from "@/hooks/useApi";
import { RiRestartLine } from "react-icons/ri";
import { useAuthStore } from "@/store/useAuthStore";

export default function OrdenesPage() {
  const handleEdit = (item: any) => console.log("Editando:", item.id);
  const handleDelete = (item: any) => confirm(`¿Eliminar ${item.id}?`);

  const [selectedOrder, setSelectedOrder] = useState<Ordenes | null>(null);

  const id_group = useAuthStore((state) => state.profile?.id);

  // 1. Buscamos la farmacia asociada al grupo
  const { data: pharmaciesData, isLoading: isLoadingPharmacy } =
    useApiQuery<any>(
      ["pharmacies-by-group", id_group],
      `/admin/Pharmacy/searchpharmacyforgroup/${id_group}`,
      { enabled: !!id_group },
    );

  // El endpoint puede retornar un array, un solo objeto, o { result: [...] } / { data: [...] }
  const pharmacies = useMemo(() => {
    if (!pharmaciesData) return [];
    if (Array.isArray(pharmaciesData)) return pharmaciesData;
    if (pharmaciesData.result && Array.isArray(pharmaciesData.result))
      return pharmaciesData.result;
    if (pharmaciesData.data && Array.isArray(pharmaciesData.data))
      return pharmaciesData.data;
    return [pharmaciesData];
  }, [pharmaciesData]);

  const id_pharmacy = pharmacies?.[0]?.id_pharmacy || pharmacies?.[0]?.id;

  const searchParams = useMemo(() => {
    if (!id_group) return null;

    return {
      id_group: id_group,
      date: new Date().toISOString(),
    };
  }, [id_group, id_pharmacy]);

  const {
    data: orders,
    isLoading: isLoadingOrders,
    error,
  } = useApiQuery<Ordenes[]>(
    ["ordenes-agents", id_group, searchParams?.date],
    "/admin/Orders/SearchOrdersAgents",
    {
      params: searchParams,
      enabled: !!id_group && !!id_pharmacy,
    },
  );

  console.log("[OrdersPage] RAW PHARMACIES DATA:", pharmaciesData);
  console.log("[OrdersPage] EXTRACTED PHARMACY ID:", id_pharmacy);
  console.log("[OrdersPage] ORDERS COUNT:", orders?.length || 0);

  // --- Estado de Filtros Genericos ---
  const [filters, setFilters] = useState({});

  const handleFilterChange = useCallback((newFilters: any) => {
    setFilters((prev) => {
      if (JSON.stringify(prev) === JSON.stringify(newFilters)) {
        return prev;
      }
      return newFilters;
    });
  }, []);

  return (
    <DashboardLayout>
      <div className="p-4 md:p-10">
        <DataTable
          data={orders || []}
          loading={isLoadingOrders || isLoadingPharmacy}
          error={error}
          columns={COLUMNS}
          itemsPerPage={10}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onView={setSelectedOrder}
          // Pasar componente de filtros generico
          filterComponent={
            <FilterGeneral
              config={FILTER_CONFIG}
              data={orders || []}
              onFilterChange={handleFilterChange}
            />
          }
          // Re-render cuando cambien los filtros
          externalFilters={filters}
          emptyTitle="No se encontraron órdenes"
          emptyDescription="Prueba ajustando el rango de fechas o los filtros"
          // Botones
        />

        {/* Modal de Detalles */}
        <OrdenesDetailModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
        />
      </div>
    </DashboardLayout>
  );
}
