"use client";
import { useState, useCallback } from "react";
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
  const { profile } = useAuthStore();
  const handleEdit = (item: any) => console.log("Editando:", item.id);
  const handleDelete = (item: any) => confirm(`¿Eliminar ${item.id}?`);

  const [selectedOrder, setSelectedOrder] = useState<Ordenes | null>(null);
  const [isAddingGroup, setIsAddingGroup] = useState(false);
  const [isAddingPharmacy, setIsAddingPharmacy] = useState(false);

  const { data, isLoading, error, refetch } = useApiQuery<Ordenes[]>(
    ["ordenes", profile?.id_group],
    "/admin/Orders/SearchOrders",
    {
      method: "GET",
      params: {
        id_group: profile?.id_group,
      },
    },
  );

  // console.log(JSON.stringify(data, null, 2));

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
          data={data || []}
          loading={isLoading}
          error={error}
          columns={COLUMNS}
          itemsPerPage={10}
          // onEdit={handleEdit}
          // onDelete={handleDelete}
          onView={setSelectedOrder}
          // Pasar componente de filtros generico
          filterComponent={
            <FilterGeneral
              config={FILTER_CONFIG}
              data={data || []}
              onFilterChange={handleFilterChange}
            />
          }
          // Re-render cuando cambien los filtros
          externalFilters={filters}
          emptyTitle="No se encontraron órdenes"
          emptyDescription="Prueba ajustando el rango de fechas o los filtros"
          // Botones
          actions={[
            {
              label: "Refrescar",
              icon: <RiRestartLine size={20} />,
              onClick: () => refetch(),
              className: "bg-emerald-500 text-white hover:bg-emerald-600",
            },
          ]}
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
