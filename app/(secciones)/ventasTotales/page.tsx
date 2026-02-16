"use client";
import { useState, useCallback } from "react";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import DashboardLayout from "@/components/ui/layout/layout";
import {
  COLUMNS,
  FILTER_CONFIG,
} from "@/features/ventasTotales/types/ventasTotales.constans";
import { FilterGeneral } from "@/components/shared/dataTable/FilterGeneral";
import { useApiQuery } from "@/hooks/useApi";
import { VentasStatsSummary } from "@/features/ventasTotales/components/VentasStatsSummary";
import { VentasDetalleExpandido } from "@/features/ventasTotales/components/VentasDetalleExpandido";
import { RiFilter3Line } from "react-icons/ri";
import { Ordenes } from "@/features/ordenes/types/ordenes.constants";

export default function VentasTotalesPage() {
  const handleEdit = (item: any) => console.log("Editando:", item.id);
  const handleDelete = (item: any) => confirm(`¿Eliminar ${item.id}?`);

  const [selectedOrder, setSelectedOrder] = useState<Ordenes | null>(null);

  const { data, isLoading, error, refetch } = useApiQuery<Ordenes[]>(
    ["ordenes"],
    "/admin/null",
  );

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

  // Datos mock para demostración de categorías y productos
  const mockCategories = [
    { name: "Farmacia y salud", amount: 12450.5 },
    { name: "Belleza", amount: 8900.2 },
    { name: "Cuidado personal", amount: 4500.0 },
  ];

  const mockProducts = [
    { name: "Atamel 500mg", amount: 5600.0 },
    { name: "Ibuprofeno 400mg", amount: 3400.0 },
    { name: "Vitamina C", amount: 1200.0 },
  ];

  return (
    <DashboardLayout>
      <div className="p-4 md:p-10 flex flex-col gap-6 bg-[#f8fafc]">
        <header className="flex flex-col gap-1">
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">
            Estadisticas y Ventas
          </h1>
          <p className="text-sm font-bold text-gray-400">
            Monitorea el rendimiento de tus farmacias en tiempo real
          </p>
        </header>

        <VentasStatsSummary />

        <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 mb-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <RiFilter3Line size={20} />
            </div>
            <h2 className="text-lg font-black text-gray-800">
              Filtros Avanzados
            </h2>
          </div>
          <FilterGeneral
            config={[
              { key: "start_date", label: "Fecha inicio", type: "date" },
              { key: "end_date", label: "Fecha fin", type: "date" },
              {
                key: "sale_type",
                label: "Tipo de venta",
                type: "select",
                options: [
                  { label: "Todas", value: "" },
                  { label: "Delivery", value: "delivery" },
                  { label: "Pickup", value: "pickup" },
                ],
              },
              {
                key: "order_status",
                label: "Estatus de orden",
                type: "select",
                options: [
                  { label: "Todas", value: "" },
                  { label: "Pagadas", value: "paid" },
                  { label: "Pendientes", value: "pending" },
                  { label: "Canceladas", value: "cancelled" },
                ],
              },
            ]}
            onFilterChange={handleFilterChange}
          />
        </div>

        <DataTable
          data={data || []}
          loading={isLoading}
          error={error}
          columns={COLUMNS}
          itemsPerPage={10}
          onView={(item) => console.log("Ver", item)}
          expandableRowRender={(item) => (
            <VentasDetalleExpandido
              categories={mockCategories}
              products={mockProducts}
            />
          )}
          emptyTitle="No se encontraron datos de ventas"
          emptyDescription="Prueba ajustando el rango de fechas o los filtros seleccionados"
        />
      </div>
    </DashboardLayout>
  );
}
