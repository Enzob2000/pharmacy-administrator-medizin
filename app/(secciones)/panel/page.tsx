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
import ItemPharmacy from "@/features/ItemPharmacy";
import { VentasByCategory } from "@/features/reportes/components/VentasByCategory";
import { useAuthStore } from "@/store/useAuthStore";
import {
  VentasTotales,
  CategoryStat,
} from "@/features/ventasTotales/types/ventasTotales.constans";
import { Ordenes } from "@/features/ordenes/types/ordenes.constants";

export default function ReporteGruposPage() {
  const { profile } = useAuthStore();

  // 1. Query para obtener todas las órdenes (usando el formato solicitado por el usuario)
  const { data: rawOrders = [], isLoading } = useApiQuery<Ordenes[]>(
    ["ordenes", profile?.id_group],
    "/admin/Orders/SearchOrders",
  );

  // 2. Cálculos de Estadísticas Reales con MANIPULACIÓN manual
  const stats = useMemo(() => {
    // Filtrar por ID de grupo del perfil (Soporte estricto para idGroup e id_group)
    const orders = rawOrders.filter(
      (o: any) =>
        o.idGroup === profile?.id_group || o.id_group === profile?.id_group,
    );

    console.log(
      "Panel - Filtrando para grupo:",
      profile?.id_group,
      "| Ordenes encontradas:",
      orders.length,
    );

    let totalSales = 0;
    const totalOrders = orders.length;
    let weeklySales = 0;

    const now = new Date();
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(now.getDate() - 7);

    const categoryTotals: Record<string, { total: number; count: number }> = {};
    const pharmacyTotals: Record<
      string,
      { name: string; count: number; total: number }
    > = {};

    orders.forEach((order) => {
      const orderAmount = order.totalreal || 0;
      totalSales += orderAmount;

      // Cálculo semanal (ventas de los últimos 7 días)
      const orderDate = new Date(order.date);
      if (orderDate >= oneWeekAgo) {
        weeklySales += orderAmount;
      }

      // Procesar medicamentos para obtener categorías reales
      order.medications?.forEach((med) => {
        const catName = med.category || "General";
        if (!categoryTotals[catName]) {
          categoryTotals[catName] = { total: 0, count: 0 };
        }
        // Calculamos el total por categoría sumando el aporte de cada medicamento
        const medContrib = (med.price || 0) * (med.quantity || 1);
        categoryTotals[catName].total += medContrib;
        categoryTotals[catName].count += 1;
      });

      // Farmacias con más órdenes
      const phKey = order.idPharmacy || order.pharmacy || "Desconocida";
      if (!pharmacyTotals[phKey]) {
        pharmacyTotals[phKey] = {
          name: order.pharmacy || "Farmacia",
          count: 0,
          total: 0,
        };
      }
      pharmacyTotals[phKey].count += 1;
      pharmacyTotals[phKey].total += orderAmount;
    });

    // Formatear categorías para el gráfico dinámico
    const formattedCategories = Object.entries(categoryTotals)
      .map(([name, data]) => ({
        name,
        value: totalSales > 0 ? (data.total / totalSales) * 100 : 0,
        amount: data.total,
      }))
      .sort((a, b) => b.amount - a.amount);

    // Farmacias destacadas ordenadas por volumen de órdenes
    const highlightedPharmacies: VentasTotales[] = Object.values(pharmacyTotals)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)
      .map((ph) => ({
        name_pharmacy: ph.name,
        total_orders: ph.total,
        categories: [],
      }));

    // Obtener el rate más reciente o usar 1
    const currentRate = orders.find((o: any) => o.rate)?.rate || 1;

    return {
      totalSales,
      totalOrders,
      weeklySales,
      formattedCategories,
      highlightedPharmacies,
      currentRate,
    };
  }, [rawOrders, profile?.id_group]);

  return (
    <DashboardLayout>
      <div className="p-4 md:p-10 flex flex-col gap-10 bg-[#f8fafc]">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-black text-slate-800 tracking-tight">
              Panel de Control Administrativo
            </h1>
            <p className="text-sm font-bold text-gray-400">
              Datos procesados del grupo {profile?.name_group || "asignado"}
            </p>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total de ventas"
            value={`$${stats.totalSales.toLocaleString("en-US", {
              minimumFractionDigits: 2,
            })} USD`}
            trend={{
              value: `${(stats.totalSales * stats.currentRate).toLocaleString(
                "es-VE",
                { minimumFractionDigits: 2, useGrouping: false },
              )} BS`,
              label: "Monto total",
              type: "up",
            }}
            variant="blue"
            icon={<HiOutlineTrendingUp size={28} />}
          />
          <StatCard
            title="Total de Ordenes"
            value={stats.totalOrders.toString()}
            trend={{ value: "---", label: "Actual", type: "up" }}
            variant="purple"
            icon={<HiOutlineClipboardList size={28} />}
          />
          <StatCard
            title="Total de Ventas Semanal"
            value={`$${stats.weeklySales.toLocaleString("en-US", {
              minimumFractionDigits: 2,
            })} USD`}
            trend={{
              value: `${(stats.weeklySales * stats.currentRate).toLocaleString(
                "es-VE",
                { minimumFractionDigits: 2, useGrouping: false },
              )} BS`,
              label: "Últ. 7 días",
              type: "up",
            }}
            variant="green"
            icon={<HiOutlineTrendingUp size={28} />}
          />
          <StatCard
            title="Total Canceladas"
            value="---"
            trend={{ value: "0", label: "Próximamente", type: "up" }}
            variant="orange"
            icon={<HiOutlineXCircle size={28} />}
          />
        </div>

        <div className="flex flex-col lg:flex-row gap-10 items-start">
          <div className="flex-1 w-full lg:w-3/5">
            <VentasByCategory categories={stats.formattedCategories} />
          </div>
          <div className="flex-1 w-full lg:w-2/5">
            <ItemPharmacy pharmacies={stats.highlightedPharmacies} />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
