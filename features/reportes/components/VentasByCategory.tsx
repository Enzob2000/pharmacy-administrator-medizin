"use client";

import { useState } from "react";
import { HiChevronDown } from "react-icons/hi";

interface CategoryData {
  name: string;
  value: number;
  amount: number;
}

const COLORS = [
  "bg-blue-500",
  "bg-purple-500",
  "bg-emerald-500",
  "bg-amber-500",
  "bg-green-500",
  "bg-blue-400",
  "bg-indigo-500",
  "bg-rose-500",
];

export function VentasByCategory({
  categories = [],
}: {
  categories?: CategoryData[];
}) {
  const [selectedMonth, setSelectedMonth] = useState("Mensual");

  return (
    <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-50 flex-1 h-full">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-black text-gray-800 tracking-tight">
          Ventas por Categorias
        </h2>
        <div className="relative group">
          <button className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all">
            Vista: {selectedMonth}
            <HiChevronDown size={18} />
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {categories.length > 0 ? (
          categories.map((cat, idx) => (
            <div key={cat.name} className="space-y-2">
              <div className="flex justify-between items-center text-sm">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-3 h-3 rounded-full ${COLORS[idx % COLORS.length]}`}
                  />
                  <span className="font-bold text-gray-500 uppercase text-[10px] tracking-wider">
                    {cat.name}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-[10px] font-bold text-gray-400">
                    $
                    {cat.amount.toLocaleString("de-DE", {
                      minimumFractionDigits: 2,
                    })}{" "}
                    USD
                  </span>
                  <span className="font-black text-gray-700">
                    {cat.value.toFixed(2)}%
                  </span>
                </div>
              </div>
              <div className="h-2.5 w-full bg-gray-50 rounded-full overflow-hidden">
                <div
                  className={`h-full ${COLORS[idx % COLORS.length]} rounded-full transition-all duration-1000`}
                  style={{ width: `${cat.value}%` }}
                />
              </div>
            </div>
          ))
        ) : (
          <p className="text-sm text-gray-400 italic text-center py-10">
            No hay datos de categorías disponibles
          </p>
        )}
      </div>
    </div>
  );
}
