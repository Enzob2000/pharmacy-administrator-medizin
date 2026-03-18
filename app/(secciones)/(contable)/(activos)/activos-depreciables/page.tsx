"use client";

import { useState, useMemo } from "react";
import DashboardLayout from "@/components/ui/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import CrearActivoDepreciableModal from "@/features/contable/activos/components/activos-depreciables/CrearActivoDepreciableModal";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useAccountant } from "@/features/contable/hooks/useAccountant";
import { ItemFinanciero } from "@/features/contable/types/activos.constans";
import { RiAddLine } from "react-icons/ri";
import { PageHeader } from "@/components/shared/layout/PageHeader";

export default function ActivosDepreciablesPage() {
  const [isAdding, setIsAdding] = useState(false);
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;

  const cleanId = selectedPharmacy?.id?.split(":")[1] || selectedPharmacy?.id;
  const id_doc = cleanId ? `${cleanId}_${periodoActual}` : "";

  // 2. New Unified Hook
  const { useMovements } = useAccountant(id_doc);

  const { data: movements = [], isLoading } = useMovements(
    "Activo",
    "Activos Fijos - Depreciables",
  );

  // Mapeo de datos
  const depreciables = useMemo(() => {
    return (movements || []).map((m) => {
      const costo = Number(m.monto) || 0;
      // Usamos saldo_pendiente que es donde guardas los años de vida útil
      const vidaUtil = Number(m.saldo_pendiente) || 0;

      // Calculamos la depreciación anual (evitando dividir por cero)
      const depreciacionCalculada = vidaUtil > 0 ? costo / vidaUtil : 0;

      return {
        ...m,
        id: m.id?.key?.String || m.fecha_registro,
        nombre: m.concepto,
        costo: costo,
        depreciacion_anual: depreciacionCalculada,
      };
    });
  }, [movements]);

  const columns = [
    {
      header: "NOMBRE DEL ACTIVO",
      key: "nombre",
      align: "left" as const,
      headerClassName:
        "text-left px-10 text-[10px] font-black text-white uppercase tracking-widest w-[40%]",
      className: "text-left px-10 py-6 w-[40%]",
      render: (item: any) => (
        <span className="font-bold text-gray-800 text-xs uppercase">
          {item.nombre}
        </span>
      ),
    },
    {
      header: "COSTO ADQUISICIÓN",
      key: "costo",
      align: "center" as const,
      headerClassName:
        "text-center px-6 text-[10px] font-black text-white uppercase tracking-widest w-[30%]",
      className: "text-center px-6 py-6 w-[30%]",
      render: (item: ItemFinanciero) => (
        <span className="font-black text-gray-800 text-sm tabular-nums">
          ${" "}
          {item.costo?.toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </span>
      ),
    },
    {
      header: "DEPRECIACIÓN ANUAL",
      key: "depreciacion_anual",
      align: "right" as const,
      headerClassName:
        "text-right px-10 text-[10px] font-black text-white uppercase tracking-widest w-[30%]",
      className: "text-right px-10 py-6 w-[30%]",
      render: (item: any) => (
        <span className="font-black text-gray-500 text-sm tabular-nums">
          ${" "}
          {Number(item.depreciacion_anual || 0).toLocaleString(undefined, {
            minimumFractionDigits: 2,
          })}
        </span>
      ),
    },
  ];

  const totalAdquisicion = useMemo(() => {
    return depreciables.reduce(
      (acc: number, curr: any) => acc + (Number(curr.costo) || 0),
      0,
    );
  }, [depreciables]);

  const totalDepreciacion = useMemo(() => {
    return depreciables.reduce(
      (acc: number, curr: any) => acc + (Number(curr.depreciacion_anual) || 0),
      0,
    );
  }, [depreciables]);

  return (
    <DashboardLayout>
      <div className="p-8 md:p-12 animate-in fade-in duration-500">
        <PageHeader
          title="Activos Depreciables"
          pharmacyName={selectedPharmacy?.name}
        >
          <button
            onClick={() => setIsAdding(true)}
            disabled={!selectedPharmacy}
            className="bg-[#0061FF] text-white rounded-2xl px-10 py-4 font-bold flex items-center gap-3 shadow-xl active:scale-95"
          >
            <RiAddLine
              className="group-hover:rotate-90 transition-transform duration-300"
              size={22}
            />
            Agregar Activo
          </button>
        </PageHeader>

        <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-blue-900/5 border border-gray-100 overflow-hidden relative">
          <DataTable
            data={depreciables}
            columns={columns}
            loading={isLoading}
            emptyTitle="No hay activos depreciables"
            emptyDescription="Registre activos que pierden valor con el tiempo aquí."
            renderFooter={() => (
              <div className="bg-[#0061FF] text-white px-12 py-8 flex justify-between items-center relative overflow-hidden">
                <span className="text-sm font-black uppercase tracking-widest">
                  Total Activos Depreciables
                </span>
                <div className="flex gap-16 text-right relative z-10">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest opacity-70 block mb-1">
                      Total Adquisición
                    </span>
                    <span className="text-2xl font-black">
                      ${" "}
                      {totalAdquisicion.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest opacity-70 block mb-1">
                      Total Depreciación
                    </span>
                    <span className="text-2xl font-black text-blue-100">
                      ${" "}
                      {totalDepreciacion.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                </div>
              </div>
            )}
          />
        </div>
      </div>

      <CrearActivoDepreciableModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
      />
    </DashboardLayout>
  );
}
