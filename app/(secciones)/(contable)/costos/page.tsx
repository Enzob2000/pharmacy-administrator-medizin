"use client";

import { useMemo, useState, useEffect } from "react";
import DashboardLayout from "@/components/ui/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import { useNegocioStore } from "@/store/useNegocioStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useApiQuery } from "@/hooks/useApi";
import api from "@/lib/axios";
import {
  HiOutlineCash,
  HiOutlineDocumentText,
  HiOutlineSearch,
  HiOutlineFilter,
} from "react-icons/hi";
import { PageHeader } from "@/components/shared/layout/PageHeader";
import { DetalleFacturaModal } from "@/features/contable/activos/components/caja/components/DetalleFacturaModal";
import {
  RiRefreshLine,
  RiInboxLine,
  RiAddCircleLine,
  RiFilterOffLine,
  RiArrowDownSLine,
  RiEyeLine,
} from "react-icons/ri";
import {
  ReporteFinanciero,
  MovimientoFinanciero,
} from "@/features/contable/types/activos.constans";
import { useAccountant } from "@/features/contable/hooks/useAccountant";
import {
  getReportId,
  getInitialReportPeriod,
} from "@/features/contable/utils/reportUtils";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";

export default function GestionCostosPage() {
  const queryClient = useQueryClient();
  const selectedNegocio = useNegocioStore((s) => s.selectedNegocio);
  const { profile } = useAuthStore();

  const [search, setSearch] = useState("");
  const [filterCaja, setFilterCaja] = useState("TODAS");
  const [sortOrder, setSortOrder] = useState("RECIENTES"); // RECIENTES, ANTIGUAS, MONTO_ALTO, MONTO_BAJO
  const [selectedItem, setSelectedItem] = useState<any>(null);

  const [notification, setNotification] = useState({
    show: false,
    type: "success" as "success" | "error",
    title: "",
    message: "",
  });

  const cleanId = selectedNegocio?.id?.split(":")[1] || selectedNegocio?.id;
  const id_doc = getReportId(selectedNegocio?.id);

  // 2. New Unified Hook
  const { useMovements, useConsolidar, useReporte, useCreateBaseReport } =
    useAccountant(id_doc);

  const { data: movements = [], isLoading } = useMovements("Activo");
  const { data: reporte, isLoading: isLoadingReporte } = useReporte();
  const { mutate: consolidar, isPending: isConsolidating } = useConsolidar();
  const { mutate: crearReporte, isPending: isCreating } = useCreateBaseReport();

  const reportExists = !!reporte;

  // 3. Auto-Open (REMOVIDO: El interceptor de Axios ya lo hace de forma más segura)
  const handleOpenMonth = () => {
    const periodISO = getInitialReportPeriod();

    crearReporte(
      {
        body: {
          id_documento: id_doc,
          id_farmacia: cleanId,
          nombre_empresa: profile?.name_group || "Empresa Medicina",
          periodo: periodISO,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["accountant"] });
        },
      },
    );
  };

  // 3. Unificación de facturas
  const facturasUnificadas = useMemo(() => {
    let combined = (movements || [])
      .filter((m: MovimientoFinanciero) => {
        const cat = (m.categoria || "").trim().toLowerCase();
        return cat === "caja general" || cat === "caja chica";
      })
      .map((m: MovimientoFinanciero) => {
        const cat = (m.categoria || "").trim().toLowerCase();
        return {
          ...m,
          numero: m.detalles_factura?.numero_factura || "S/N",
          fecha: m.detalles_factura?.fecha_factura || m.fecha_registro || "",
          nombre: m.concepto || "Proveedor",
          monto: m.monto || 0,
          tipo: cat === "caja general" ? "General" : "Chica",
        };
      });

    // --- APLICAR FILTROS ---
    if (filterCaja !== "TODAS") {
      combined = combined.filter((f) => f.tipo === filterCaja);
    }

    if (search) {
      const lower = search.toLowerCase();
      combined = combined.filter(
        (f) =>
          f.nombre.toLowerCase().includes(lower) ||
          f.numero.toLowerCase().includes(lower),
      );
    }

    // --- APLICAR ORDEN ---
    combined.sort((a, b) => {
      if (sortOrder === "RECIENTES")
        return new Date(b.fecha).getTime() - new Date(a.fecha).getTime();
      if (sortOrder === "ANTIGUAS")
        return new Date(a.fecha).getTime() - new Date(b.fecha).getTime();
      if (sortOrder === "MONTO_ALTO") return (b.monto || 0) - (a.monto || 0);
      if (sortOrder === "MONTO_BAJO") return (a.monto || 0) - (b.monto || 0);
      return 0;
    });

    return combined;
  }, [movements, filterCaja, search, sortOrder]);

  const totalCostosActuales = useMemo(() => {
    return facturasUnificadas.reduce((acc, curr) => acc + (curr.monto || 0), 0);
  }, [facturasUnificadas]);

  const handleConsolidar = () => {
    if (!selectedNegocio?.id) return;

    consolidar(
      {
        url: `/admin/reportes/${id_doc}/consolidar/${cleanId}`,
      },
      {
        onSuccess: () => {
          setNotification({
            show: true,
            type: "success",
            title: "Consolidación Exitosa",
            message:
              "Los totales del reporte han sido actualizados correctamente.",
          });
        },
        onError: (err: any) => {
          setNotification({
            show: true,
            type: "error",
            title: "Error",
            message:
              err.response?.data?.message ||
              "No se pudo consolidar el reporte.",
          });
        },
      },
    );
  };

  // Definición de columnas
  const columns = [
    {
      header: "TIPO",
      key: "tipo",
      render: (f: any) => (
        <span
          className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase ${
            f.tipo === "General"
              ? "bg-indigo-50 text-indigo-600"
              : "bg-amber-50 text-amber-600"
          }`}
        >
          {f.tipo}
        </span>
      ),
    },
    {
      header: "Nº FACTURA",
      key: "numero",
      className: "py-5 px-8 text-[11px] font-bold text-indigo-600 uppercase",
    },
    {
      header: "FECHA",
      key: "fecha",
      render: (f: any) => (
        <span className="text-slate-500 font-medium">
          {f.fecha?.split("T")[0] || "---"}
        </span>
      ),
    },
    {
      header: "NOMBRE / EMPRESA",
      key: "nombre",
      className: "font-bold text-slate-700 uppercase text-xs",
    },
    {
      header: "MONTO",
      key: "monto",
      headerClassName:
        "text-right px-8 py-4 text-[11px] font-black text-blue-50 uppercase tracking-widest",
      className: "text-right px-8 font-bold text-slate-500",
      render: (f: any) =>
        `$ ${(f.monto || 0).toLocaleString("es-VE", { minimumFractionDigits: 2 })}`,
    },
  ];

  return (
    <DashboardLayout>
      <div className="p-8 md:p-12 animate-in fade-in duration-500">
        <PageHeader
          title="Control de Costos"
          negocioName={selectedNegocio?.name}
        >
          {/* <button
            onClick={handleConsolidar}
            disabled={!selectedNegocio || isConsolidating}
            className="group bg-[#0061FF] text-white hover:bg-blue-700 rounded-2xl px-10 py-4 font-bold text-sm flex items-center gap-3 shadow-lg hover:shadow-blue-200 transition-all active:scale-95 disabled:opacity-50"
          >
            <RiRefreshLine
              className={cn(
                "group-hover:rotate-180 transition-transform duration-500",
                isConsolidating && "animate-spin",
              )}
              size={20}
            />
            {isConsolidating ? "Consolidando..." : "Consolidar Reporte"}
          </button> */}
        </PageHeader>

        {/* FILTROS AVANZADOS */}
        <div className="flex flex-wrap items-center gap-4 mb-8 bg-white/50 backdrop-blur-sm p-4 rounded-3xl border border-gray-100/50">
          <div className="flex items-center gap-3 flex-1 min-w-[240px]">
            <div className="relative flex-1">
              <HiOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por factura o empresa..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-11 pr-4 py-3.5 bg-white border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all text-sm font-bold text-gray-700"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <SelectFilter
              value={filterCaja}
              onChange={setFilterCaja}
              options={[
                { label: "Todas las Cajas", value: "TODAS" },
                { label: "Caja General", value: "General" },
                { label: "Caja Chica", value: "Chica" },
              ]}
              icon={<HiOutlineFilter />}
            />

            <SelectFilter
              value={sortOrder}
              onChange={setSortOrder}
              options={[
                { label: "Más Recientes", value: "RECIENTES" },
                { label: "Más Antiguas", value: "ANTIGUAS" },
                { label: "Monto Mayor", value: "MONTO_ALTO" },
                { label: "Monto Menor", value: "MONTO_BAJO" },
              ]}
              icon={<HiOutlineFilter />}
            />

            {(search ||
              filterCaja !== "TODAS" ||
              sortOrder !== "RECIENTES") && (
              <button
                onClick={() => {
                  setSearch("");
                  setFilterCaja("TODAS");
                  setSortOrder("RECIENTES");
                }}
                className="p-3.5 bg-rose-50 text-rose-500 rounded-2xl hover:bg-rose-100 transition-all active:scale-95"
              >
                <RiFilterOffLine size={20} />
              </button>
            )}
          </div>
        </div>

        {/* SUMMARY CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
          <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100/50 shadow-sm flex items-center gap-5">
            <div className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl">
              <HiOutlineDocumentText size={28} />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">
                Documentos
              </p>
              <h3 className="text-2xl font-black text-slate-800">
                {facturasUnificadas.length}
              </h3>
            </div>
          </div>

          <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100/50 shadow-sm flex items-center gap-5 md:col-span-3 relative overflow-hidden group">
            <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl z-10">
              <HiOutlineCash size={28} />
            </div>
            <div className="z-10 flex-1">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                Total Inversión (Vista Actual)
              </p>
              <h3 className="text-3xl font-black text-slate-800">
                <span className="text-emerald-500 mr-1">$</span>
                {totalCostosActuales.toLocaleString("es-VE", {
                  minimumFractionDigits: 2,
                })}
              </h3>
            </div>
            <HiOutlineCash className="absolute -right-10 -bottom-10 text-slate-50 size-48 opacity-50 group-hover:scale-110 transition-transform duration-700" />
          </div>
        </div>

        {/* TABLA SECTION */}
        <div className="bg-white rounded-[3rem] border border-slate-100 shadow-[0_40px_100px_rgba(0,0,0,0.04)] overflow-hidden backdrop-blur-sm">
          {isLoading || isLoadingReporte || isCreating ? (
            <div className="py-40 flex flex-col items-center justify-center text-center px-6">
              <div className="relative">
                <div className="size-20 border-4 border-blue-50 border-t-blue-500 rounded-full animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="size-10 bg-blue-500/10 rounded-full animate-pulse" />
                </div>
              </div>
              <p className="text-slate-400 mt-8 font-bold text-xs uppercase tracking-[0.3em] animate-pulse">
                Cargando información...
              </p>
            </div>
          ) : facturasUnificadas.length > 0 ? (
            <DataTable
              data={facturasUnificadas}
              columns={columns}
              loading={isLoading || isLoadingReporte}
              onView={(item) => setSelectedItem(item)}
              emptyTitle="Sin resultados"
              emptyDescription="No se encontraron movimientos registrados."
              renderFooter={() => (
                <div className="bg-gradient-to-r from-slate-800 to-black text-white px-12 py-8 flex justify-between items-center relative">
                  <div className="relative z-10">
                    <span className="text-[10px] font-black uppercase tracking-[0.4em] opacity-60 block mb-1">
                      Balance Filtrado
                    </span>
                    <span className="text-sm font-bold opacity-40 uppercase tracking-widest">
                      Total Facturado
                    </span>
                  </div>
                  <div className="text-right relative z-10">
                    <span className="text-3xl font-black tracking-tighter">
                      ${" "}
                      {totalCostosActuales.toLocaleString("es-VE", {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                    <span className="text-sm font-bold ml-2 opacity-50">
                      USD
                    </span>
                  </div>
                </div>
              )}
            />
          ) : !reportExists ? (
            <div className="py-40 flex flex-col items-center justify-center text-center px-6">
              <div className="size-20 bg-slate-50 text-slate-300 rounded-[2rem] flex items-center justify-center mb-6">
                <RiInboxLine size={40} />
              </div>
              <h2 className="text-xl font-bold text-slate-400 mb-2">
                Información no disponible
              </h2>
              <p className="text-slate-300 max-w-xs mb-8 text-sm font-medium">
                No se encontraron registros para este periodo.
              </p>
              <button
                onClick={handleOpenMonth}
                className="text-blue-500 font-black text-xs uppercase tracking-widest hover:text-blue-600 transition-colors"
              >
                Reintentar Carga
              </button>
            </div>
          ) : (
            <DataTable
              data={facturasUnificadas}
              columns={columns}
              loading={isLoading || isLoadingReporte}
              onView={(item) => setSelectedItem(item)}
              emptyTitle="Sin resultados"
              emptyDescription="No se encontraron movimientos registrados."
              renderFooter={() => (
                <div className="bg-gradient-to-r from-slate-800 to-black text-white px-12 py-8 flex justify-between items-center relative">
                  <div className="relative z-10">
                    <span className="text-[10px] font-black uppercase tracking-[0.4em] opacity-60 block mb-1">
                      Balance Filtrado
                    </span>
                    <span className="text-sm font-bold opacity-40 uppercase tracking-widest">
                      Total Facturado
                    </span>
                  </div>
                  <div className="text-right relative z-10">
                    <span className="text-3xl font-black tracking-tighter">
                      ${" "}
                      {totalCostosActuales.toLocaleString("es-VE", {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                    <span className="text-sm font-bold ml-2 opacity-50">
                      USD
                    </span>
                  </div>
                </div>
              )}
            />
          )}
        </div>
      </div>

      <DetalleFacturaModal
        isOpen={!!selectedItem}
        onClose={() => setSelectedItem(null)}
        data={selectedItem}
      />

      <NotificationDialog
        isOpen={notification.show}
        type={notification.type}
        title={notification.title}
        message={notification.message}
        onClose={() => setNotification((prev) => ({ ...prev, show: false }))}
      />
    </DashboardLayout>
  );
}

function SelectFilter({ value, onChange, options, icon }: any) {
  return (
    <div className="relative flex items-center">
      <div className="absolute left-4 z-10 text-gray-400 pointer-events-none">
        {icon}
      </div>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none pl-11 pr-10 py-3.5 bg-white border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all text-xs font-black uppercase tracking-widest text-gray-700 cursor-pointer hover:bg-gray-50 shadow-sm"
      >
        {options.map((opt: any) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <div className="absolute right-4 pointer-events-none text-gray-400">
        <RiArrowDownSLine />
      </div>
    </div>
  );
}
