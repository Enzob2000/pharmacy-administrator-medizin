"use client";

import { useState } from "react";
import { HiX } from "react-icons/hi";
import { RiMoneyDollarCircleLine } from "react-icons/ri";
import { CgSpinnerTwo } from "react-icons/cg";

interface AbonoModalProps {
  item: any;
  onClose: () => void;
  onConfirm: (monto: number) => void;
  isPending: boolean;
}

export function AbonoModal({
  item,
  onClose,
  onConfirm,
  isPending,
}: AbonoModalProps) {
  // Si saldo_pendiente es 0 o null, usamos el monto total como deuda inicial
  const deudaReal =
    item?.saldo_pendiente !== undefined && item?.saldo_pendiente !== 0
      ? item.saldo_pendiente
      : item?.monto || 0;

  const [monto, setMonto] = useState<number>(deudaReal);
  const isOverLimit = monto > deudaReal;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-8">
          <div className="flex justify-between items-start mb-6">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
              <RiMoneyDollarCircleLine size={32} />
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <HiX className="text-gray-400" size={24} />
            </button>
          </div>

          <h3 className="text-2xl font-black text-gray-800 mb-1">
            Gestionar Pago
          </h3>
          <p className="text-xs font-bold text-blue-500 uppercase tracking-widest mb-6 px-1">
            {item?.nombre || item?.concepto || "Registro seleccionado"}
          </p>

          <div className="bg-gray-50 border border-gray-100 rounded-3xl p-6 mb-8">
            <span className="text-[10px] font-black uppercase text-gray-400">
              Saldo Pendiente
            </span>
            <div className="text-3xl font-black text-gray-800">
              ${" "}
              {deudaReal.toLocaleString(undefined, {
                minimumFractionDigits: 2,
              })}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-gray-400 ml-1">
              Monto a abonar
            </label>
            <input
              type="number"
              autoFocus
              value={monto}
              onChange={(e) => setMonto(Number(e.target.value))}
              max={deudaReal}
              className={`w-full bg-gray-50 border-2 rounded-2xl px-6 py-4 text-xl font-bold outline-none transition-all ${
                isOverLimit
                  ? "border-red-200 text-red-600"
                  : "border-gray-100 focus:border-blue-500"
              }`}
            />
            {isOverLimit && (
              <p className="text-[10px] text-red-500 font-bold italic">
                El monto excede la deuda.
              </p>
            )}
          </div>
        </div>

        <div className="flex p-4 gap-3 bg-gray-50">
          <button
            onClick={onClose}
            className="flex-1 py-4 font-bold text-gray-500"
          >
            Cancelar
          </button>
          <button
            disabled={monto <= 0 || isOverLimit || isPending}
            onClick={() => onConfirm(monto)}
            className="flex-[2] py-4 bg-blue-600 text-white rounded-2xl font-black shadow-lg hover:bg-blue-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isPending ? (
              <CgSpinnerTwo className="animate-spin" size={20} />
            ) : (
              "Confirmar"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
