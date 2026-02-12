"use client";

import { useMemo, useState, useCallback } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import { StatCard } from "@/components/shared/statsCards/statCard";
import {
  HiOutlineTrendingUp,
  HiOutlineClipboardList,
  HiOutlineDocumentText,
  HiOutlineXCircle,
} from "react-icons/hi";
import { useApiQuery } from "@/hooks/useApi";
import {
  COLUMNS_CONFIG,
  GrupoReporte,
  PharmacyDetail,
} from "@/features/reportes/types/reportes.constants";
import { PharmacyReportSubList } from "@/features/reportes/components/PharmacyReportSubList";
import {
  Ordenes,
  FILTER_CONFIG,
} from "@/features/ordenes/types/ordenes.constants";
import { FilterGeneral } from "@/components/shared/dataTable/FilterGeneral";
import {
  searchInObject,
  getNestedValue,
} from "@/components/shared/dataTable/useDataTable";
import ItemPharmacy from "@/features/ItemPharmacy";

export default function ReporteGruposPage() {
  const [filters, setFilters] = useState<Record<string, any>>({});

  const {
    data: orders,
    isLoading,
    error,
    refetch,
  } = useApiQuery<Ordenes[]>(
    ["ordenes-reportes"],
    "/admin/Orders/SearchOrders",
  );

  const handleFilterChange = useCallback((newFilters: any) => {
    setFilters(newFilters);
  }, []);

  const filteredOrders = useMemo(() => {
    if (!orders) return [];

    return orders.filter((order) => {
      for (const key in filters) {
        const filterValue = filters[key];
        if (
          filterValue === undefined ||
          filterValue === null ||
          filterValue === ""
        )
          continue;

        const itemValue = getNestedValue(order, key);

        if (
          typeof filterValue === "object" &&
          !Array.isArray(filterValue) &&
          ("start" in filterValue || "end" in filterValue)
        ) {
          const { start, end } = filterValue as { start: string; end: string };
          if (!itemValue) return false;
          const dateVal = new Date(itemValue as string | number).getTime();

          if (start) {
            const [y, m, d] = start.split("-").map(Number);
            const startTime = new Date(y, m - 1, d, 0, 0, 0).getTime();
            if (dateVal < startTime) return false;
          }
          if (end) {
            const [y, m, d] = end.split("-").map(Number);
            const endTime = new Date(y, m - 1, d, 23, 59, 59, 999).getTime();
            if (dateVal > endTime) return false;
          }
          continue;
        }

        const stringFilter = String(filterValue).toLowerCase();
        const stringItem = String(itemValue).toLowerCase();

        if (key === "search") {
          if (!searchInObject(order, String(filterValue))) return false;
          continue;
        }

        if (stringItem !== stringFilter) return false;
      }
      return true;
    });
  }, [orders, filters]);

  const reportsData = useMemo(() => {
    const groupsMap = new Map<string, GrupoReporte>();

    filteredOrders.forEach((order) => {
      const gId =
        (order as any).idGroup ||
        (order as any).groupId ||
        (order as any).group_id ||
        (order as any).id_group ||
        order.nameGroup ||
        "unknown-group";

      const gName = order.nameGroup || "Sin Grupo";

      const pId =
        (order as any).idPharmacy ||
        (order as any).pharmacyId ||
        (order as any).pharmacy_id ||
        (order as any).id_pharmacy ||
        order.pharmacy ||
        "unknown-pharmacy";

      const pName = order.pharmacy || "Sucursal Desconocida";

      const amount = Number(order.totalreal) || 0;

      if (!groupsMap.has(gId)) {
        groupsMap.set(gId, {
          id: gId,
          name_group: gName,
          total_ingresado: 0,
          pharmacy_details: [],
        });
      }

      const group = groupsMap.get(gId)!;
      group.total_ingresado += amount;

      let pharmacy = group.pharmacy_details.find((p) => p.id === pId);

      if (!pharmacy) {
        pharmacy = {
          id: pId,
          name: pName,
          total_orders: 0,
          total_revenue: 0,
        };
        group.pharmacy_details.push(pharmacy);
      }

      pharmacy.total_orders += 1;
      pharmacy.total_revenue += amount;
    });

    return Array.from(groupsMap.values());
  }, [filteredOrders]);

  const stats = useMemo(() => {
    const todayStr = new Date().toISOString().split("T")[0];

    return filteredOrders.reduce(
      (acc, order) => {
        const orderDate = new Date(order.date).toISOString().split("T")[0];
        return {
          total: acc.total + (order.totalreal || 0),
          count: acc.count + 1,
          today:
            orderDate === todayStr
              ? acc.today + (order.totalreal || 0)
              : acc.today,
        };
      },
      { total: 0, count: 0, today: 0 },
    );
  }, [filteredOrders]);

  const columns = useMemo(
    () =>
      COLUMNS_CONFIG.map((col) => {
        if (col.key === "pharmacies_count") {
          return {
            ...col,
            render: (item: GrupoReporte) => (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-black bg-blue-100 text-blue-700 uppercase tracking-tighter shadow-sm">
                {item.pharmacy_details.length} Sedes
              </span>
            ),
          };
        }
        if (col.key === "total_ingresado") {
          return {
            ...col,
            render: (item: GrupoReporte) => (
              <div className="flex flex-col items-end">
                <span className="font-black text-gray-800 text-lg">
                  $
                  {item.total_ingresado.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                  })}
                </span>
              </div>
            ),
          };
        }
        if (col.key === "name_group") {
          return {
            ...col,
            render: (item: GrupoReporte) => (
              <div className="flex flex-col">
                <span className="font-black text-gray-900 leading-tight text-base">
                  {item.name_group}
                </span>
                <span className="text-[10px] text-blue-500 font-bold uppercase tracking-widest mt-1">
                  GRUPO ACTIVO
                </span>
              </div>
            ),
          };
        }
        return col;
      }),
    [],
  );

  return (
    <DashboardLayout>
      <div className="p-4 md:p-10 flex flex-col gap-10">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-bold text-gray-800">
              Panel de Control Administrativo
            </h1>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total de Ventas"
            value={`$${stats.total.toLocaleString("en-US", { minimumFractionDigits: 2 })}`}
            variant="blue"
            icon={<HiOutlineTrendingUp size={32} />}
          />
          <StatCard
            title="Total de Ordenes"
            value={stats.count}
            variant="purple"
            icon={<HiOutlineClipboardList size={32} />}
          />
          <StatCard
            title="Total de Ventas Semanal"
            value={`$${stats.today.toLocaleString("en-US", { minimumFractionDigits: 2 })}`}
            variant="green"
            icon={<HiOutlineTrendingUp size={32} />}
          />
          <StatCard
            title="Total Canceladas"
            value={`$${stats.today.toLocaleString("en-US", { minimumFractionDigits: 2 })}`}
            variant="orange"
            icon={<HiOutlineXCircle size={32} />}
          />
        </div>

        <ItemPharmacy />
      </div>
    </DashboardLayout>
  );
}
