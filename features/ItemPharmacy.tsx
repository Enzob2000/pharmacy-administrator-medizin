"use client";

import { HiChevronDown } from "react-icons/hi";

interface Pharmacy {
  id: number;
  name: string;
  sales: number;
}

export default function FeaturedPharmacies() {
  // Datos de ejemplo basados en tu imagen
  const pharmacies: Pharmacy[] = [
    { id: 1, name: "Farmacia 1", sales: 1423 },
    { id: 2, name: "Farmacia 2", sales: 1341 },
    { id: 3, name: "Farmacia 3", sales: 1052 },
    { id: 4, name: "Farmacia 4", sales: 884 },
    { id: 5, name: "Farmacia 5", sales: 643 },
  ];

  return (
    <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-50 flex-1">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-black text-gray-800 tracking-tight">
          Farmacias Destacadas
        </h2>
        <div className="relative group">
          <button className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all">
            Mes: Mayo 2019
            <HiChevronDown size={18} />
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {pharmacies.map((pharmacy) => (
          <div
            key={pharmacy.id}
            className="flex items-center p-5 bg-gray-50/50 hover:bg-gray-100/50 transition-all rounded-[1.5rem] border border-transparent group"
          >
            <div className="flex-shrink-0 w-16 h-16 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center overflow-hidden">
              <img
                src={`https://api.dicebear.com/7.x/initials/svg?seed=${pharmacy.name}&backgroundColor=f1f5f9`}
                alt={pharmacy.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="ml-5 flex-grow">
              <h3 className="text-lg font-black text-gray-800 tracking-tight">
                {pharmacy.name}
              </h3>
              <p className="text-xs font-bold text-gray-400">
                {pharmacy.sales.toLocaleString()} Unidades vendidas
              </p>
            </div>

            <button className="px-4 py-1.5 text-blue-600 font-black text-xs hover:bg-blue-50 rounded-lg transition-colors">
              Ver más
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
