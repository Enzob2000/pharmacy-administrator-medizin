import React from "react";
import {
  IoPerson,
  IoWalletOutline,
  IoCardOutline,
  IoPhonePortraitOutline,
} from "react-icons/io5";
import { FaDollarSign, FaBarcode } from "react-icons/fa6";

interface SalesSummaryProps {
  agentName: string;
  agentId: string;
  efectivoUsd: number;
  divisasUsd: number;
  tarjetasUsd: number;
  pagoMovilUsd: number;
  biopagoUsd: number;
}

const SalesSummaryCard: React.FC<SalesSummaryProps> = ({
  agentName,
  agentId,
  efectivoUsd,
  divisasUsd,
  tarjetasUsd,
  pagoMovilUsd,
  biopagoUsd,
}) => {
  const totalUsd =
    efectivoUsd + tarjetasUsd + pagoMovilUsd + biopagoUsd + divisasUsd;

  return (
    <div className="max-w-md mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 font-sans">
      {/* Header con Info del Agente */}
      <div className="bg-slate-50 p-6 border-b border-gray-100">
        <div className="flex items-center gap-4">
          <div className="bg-blue-600 p-3 rounded-2xl shadow-lg shadow-blue-200">
            <IoPerson className="text-white text-xl" />
          </div>
          <div className="flex-1">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em]">
              Agente de Ventas
            </h3>
            <p className="text-lg font-bold text-slate-800 leading-tight">
              {agentName}
            </p>
            <span className="text-[11px] font-bold text-blue-600 bg-blue-100/50 px-2 py-0.5 rounded-md mt-1 inline-block">
              ID: {agentId}
            </span>
          </div>
        </div>
      </div>

      {/* Cuerpo de Ventas */}
      <div className="p-6 space-y-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-black text-slate-800 tracking-tight">
            Ventas Totales
          </h2>
          <button className="bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold py-2.5 px-5 rounded-xl transition-all active:scale-95 shadow-lg shadow-blue-100 uppercase tracking-wider">
            Cerrar Caja
          </button>
        </div>

        <div className="space-y-2">
          <RowItem
            icon={<IoWalletOutline />}
            label="Efectivo USD"
            value={`$${efectivoUsd.toFixed(2)}`}
          />
          <RowItem
            icon={<FaDollarSign />}
            label="Divisas USD"
            value={`$${divisasUsd.toFixed(2)}`}
            color="text-emerald-600"
          />
          <RowItem
            icon={<IoCardOutline />}
            label="Tarjetas USD"
            value={`$${tarjetasUsd.toFixed(2)}`}
          />
          <RowItem
            icon={<IoPhonePortraitOutline />}
            label="Pago Móvil USD"
            value={`$${pagoMovilUsd.toFixed(2)}`}
          />
          <RowItem
            icon={<FaBarcode />}
            label="Biopago USD"
            value={`$${biopagoUsd.toFixed(2)}`}
          />
        </div>

        <div className="relative py-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-dashed border-gray-200"></div>
          </div>
        </div>

        {/* Totales en Caja */}
        <div className="space-y-3">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
            Resumen de totales
          </p>

          <div className="bg-slate-50 rounded-2xl p-4 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm font-semibold text-slate-500">
                Total Ventas
              </span>
              <span className="text-2xl font-black text-emerald-600">
                $
                {totalUsd.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                })}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Sub-componente para las filas con react-icons
const RowItem = ({
  icon,
  label,
  value,
  color = "text-slate-700",
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color?: string;
}) => (
  <div className="flex justify-between items-center p-2 rounded-xl hover:bg-slate-50 transition-colors group">
    <div className="flex items-center gap-3">
      <div className="text-lg text-slate-400 group-hover:text-blue-500 transition-colors">
        {icon}
      </div>
      <span className="text-sm font-bold text-slate-600 tracking-tight">
        {label}
      </span>
    </div>
    <span className={`text-sm font-black ${color}`}>{value}</span>
  </div>
);

export default SalesSummaryCard;
