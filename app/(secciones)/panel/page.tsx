"use client";

import { useMemo, useState, useCallback } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import { StatCard } from "@/components/shared/statsCards/statCard";
import {
  HiOutlineTrendingUp,
  HiOutlineClipboardList,
  HiOutlineXCircle,
} from "react-icons/hi";
import { useApiQuery } from "@/hooks/useApi";
import {
  COLUMNS_CONFIG,
  GrupoReporte,
} from "@/features/reportes/types/reportes.constants";
import { Ordenes } from "@/features/ordenes/types/ordenes.constants";
import { getNestedValue } from "@/components/shared/dataTable/useDataTable";
import ItemPharmacy from "@/features/ItemPharmacy";
import { VentasByCategory } from "@/features/reportes/components/VentasByCategory";

export default function ReporteGruposPage() {
  const [filters] = useState<Record<string, any>>({});

  const { data: orders = [] } = useApiQuery<Ordenes[]>(
    ["ordenes-reportes"],
    "/admin/Orders/SearchOrders",
  );

  const stats = useMemo(() => {
    const todayStr = new Date().toISOString().split("T")[0];

    return orders.reduce(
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
  }, [orders]);

  return (
    <DashboardLayout>
      <div className="p-4 md:p-10 flex flex-col gap-10 bg-[#f8fafc]">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-black text-slate-800 tracking-tight">
              Panel de Control Administrativo
            </h1>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total de ventas"
            value="89,000 BsS"
            trend={{ value: "8.5%", label: "Último mes", type: "up" }}
            variant="blue"
            icon={<HiOutlineTrendingUp size={28} />}
          />
          <StatCard
            title="Total de Ordenes"
            value="10293"
            trend={{ value: "3.5%", label: "Último mes", type: "up" }}
            variant="purple"
            icon={<HiOutlineClipboardList size={28} />}
          />
          <StatCard
            title="Total de Ventas Semanal"
            value="89,000 BsS"
            trend={{ value: "2.5%", label: "Última semana", type: "down" }}
            variant="green"
            icon={<HiOutlineTrendingUp size={28} />}
          />
          <StatCard
            title="Total Canceladas"
            value="2040"
            trend={{ value: "1.5%", label: "Última semana", type: "up" }}
            variant="orange"
            icon={<HiOutlineXCircle size={28} />}
          />
        </div>

        <div className="flex flex-col lg:flex-row gap-10">
          <VentasByCategory />
          <ItemPharmacy />
        </div>
      </div>
    </DashboardLayout>
  );
}
