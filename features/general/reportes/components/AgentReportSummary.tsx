"use client";

import { ReporteCierres } from "@/features/general/reportes/types/reportes.constants";
import {
  RiUserSharedLine,
  RiMoneyDollarCircleLine,
  RiBankCardLine,
  RiSmartphoneLine,
  RiShieldFlashLine,
  RiExchangeDollarLine,
} from "react-icons/ri";

interface AgentReportSummaryProps {
  data: ReporteCierres[];
  isLoading: boolean;
}

export const AgentReportSummary = ({
  data,
  isLoading,
}: AgentReportSummaryProps) => {
  if (isLoading) {
    return (
      <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="min-w-[300px] h-[340px] bg-white rounded-3xl border border-gray-100 animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="bg-white p-8 rounded-3xl border border-dashed border-gray-200 text-center">
        <p className="text-gray-400 font-bold text-sm">
          No hay cierres registrados para este periodo
        </p>
      </div>
    );
  }

  return (
    <div className="flex gap-4 overflow-x-auto pb-6 custom-scrollbar">
      {data.map((report, idx) => (
        <div
          key={idx}
          className="min-w-[320px] bg-white rounded-3xl p-6 border border-gray-100 shadow-sm hover:shadow-lg transition-all group"
        >
          {/* Header con Nombre e ID */}
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <RiUserSharedLine size={24} />
            </div>
            <div>
              <h3 className="text-sm font-black text-gray-800 uppercase tracking-tight">
                {report.nombre_agente}
              </h3>
              {/* <span className="text-[10px] font-bold text-gray-400 tracking-widest uppercase">
                ID: {report.id_agente || "000"}
              </span> */}
            </div>
          </div>

          <h4 className="text-[11px] font-black text-blue-500 mb-4 uppercase tracking-widest border-b border-blue-50 pb-2">
            Ventas Totales
          </h4>

          <div className="space-y-3.5">
            <RowItem
              icon={<RiMoneyDollarCircleLine className="text-orange-400" />}
              label="Efectivo Bs."
              value={`${(report.efectivo_bs || 0).toFixed(2)} Bs`}
            />
            <RowItem
              icon={<RiExchangeDollarLine className="text-emerald-500" />}
              label="Divisas $"
              value={`$${(report.divisas_usd || 0).toFixed(2)}`}
            />
            <RowItem
              icon={<RiBankCardLine className="text-purple-500" />}
              label="Tarjetas"
              value={`${(report.tarjetas_bs || 0).toFixed(2)} Bs`}
            />
            <RowItem
              icon={<RiSmartphoneLine className="text-blue-400" />}
              label="Pago Móvil"
              value={`${(report.pago_movil_bs || 0).toFixed(2)} Bs`}
            />
            <RowItem
              icon={<RiShieldFlashLine className="text-indigo-500" />}
              label="Biopago"
              value={`${(report.biopago_bs || 0).toFixed(2)} Bs`}
            />

            {/* Resumen Final estilo Ticket */}
            <div className="pt-4 mt-4 border-t-2 border-dashed border-gray-100 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black text-gray-400 uppercase">
                  Total en Bs
                </span>
                <span className="text-sm font-black text-blue-700">
                  {(report.total_bs || 0).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black text-gray-400 uppercase">
                  Total en Divisas
                </span>
                <span className="text-lg font-black text-emerald-600">
                  ${(report.total_usd || 0).toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

const RowItem = ({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) => (
  <div className="flex justify-between items-center group/row">
    <div className="flex items-center gap-2.5">
      <span className="text-lg opacity-80">{icon}</span>
      <span className="text-[11px] font-bold text-gray-500 uppercase tracking-tight">
        {label}
      </span>
    </div>
    <span className="text-xs font-black text-gray-800 tracking-tight">
      {value}
    </span>
  </div>
);
