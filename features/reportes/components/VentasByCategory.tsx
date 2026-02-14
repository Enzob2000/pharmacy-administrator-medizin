"use client";

import { useState } from "react";
import { HiChevronDown } from "react-icons/hi";

interface CategoryData {
  name: string;
  percentage: number;
  color: string;
}

const CATEGORIES: CategoryData[] = [
  { name: "Farmacia y salud", percentage: 81.57, color: "bg-blue-500" },
  { name: "Belleza", percentage: 63.25, color: "bg-purple-500" },
  { name: "Cuidado personal", percentage: 52.95, color: "bg-emerald-500" },
  { name: "Alimentos y Bebidas", percentage: 50.01, color: "bg-amber-500" },
  { name: "Bebé", percentage: 47.29, color: "bg-green-500" },
  { name: "Hogar y Otros", percentage: 25.29, color: "bg-blue-400" },
];

export function VentasByCategory() {
  const [selectedMonth, setSelectedMonth] = useState("Mayo 2019");

  return (
    <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-50 flex-1">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-black text-gray-800 tracking-tight">
          Ventas por Categorias
        </h2>
        <div className="relative group">
          <button className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all">
            Mes: {selectedMonth}
            <HiChevronDown size={18} />
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {CATEGORIES.map((cat) => (
          <div key={cat.name} className="space-y-2">
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${cat.color}`} />
                <span className="font-bold text-gray-500 uppercase text-[10px] tracking-wider">
                  {cat.name}
                </span>
              </div>
              <span className="font-black text-gray-700">
                {cat.percentage}%
              </span>
            </div>
            <div className="h-2.5 w-full bg-gray-50 rounded-full overflow-hidden">
              <div
                className={`h-full ${cat.color} rounded-full transition-all duration-1000`}
                style={{ width: `${cat.percentage}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
