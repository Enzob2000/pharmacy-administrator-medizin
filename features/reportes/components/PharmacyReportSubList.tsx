import { RiMoneyDollarCircleLine, RiFileList3Line } from "react-icons/ri";
import { PharmacyDetail } from "../types/reportes.constants";

interface PharmacyReportSubListProps {
  pharmacies: PharmacyDetail[];
}

export const PharmacyReportSubList = ({
  pharmacies,
}: PharmacyReportSubListProps) => {
  if (!pharmacies || pharmacies.length === 0) {
    return (
      <div className="py-8 text-center text-gray-400 italic bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
        No hay datos de ventas para las farmacias de este grupo.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm mt-2 mb-6 mx-2 md:mx-6">
      {/* Desktop View */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="py-4 px-6 font-bold text-gray-500 uppercase text-[10px] tracking-wider">
                Farmacia
              </th>
              <th className="py-4 px-6 font-bold text-gray-500 uppercase text-[10px] tracking-wider text-center">
                Órdenes Totales
              </th>
              <th className="py-4 px-6 font-bold text-gray-500 uppercase text-[10px] tracking-wider text-right">
                Ingreso Acumulado
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {pharmacies.map((pharmacy) => (
              <tr
                key={pharmacy.id}
                className="hover:bg-blue-50/30 transition-colors"
              >
                <td className="py-4 px-6">
                  <span className="font-bold text-gray-800">
                    {pharmacy.name}
                  </span>
                </td>
                <td className="py-4 px-6 text-center">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-bold">
                    <RiFileList3Line size={14} className="text-gray-400" />
                    {pharmacy.total_orders}
                  </div>
                </td>
                <td className="py-4 px-6 text-right font-black text-blue-600">
                  $
                  {pharmacy.total_revenue.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                  })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile View (Cards) */}
      <div className="md:hidden divide-y divide-gray-100">
        <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
          <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest">
            Detalle por Sucursal
          </span>
        </div>
        {pharmacies.map((pharmacy) => (
          <div key={pharmacy.id} className="p-5 space-y-4">
            <div className="flex justify-between items-center">
              <h4 className="text-sm font-black text-gray-800 tracking-tight">
                {pharmacy.name}
              </h4>
              <div className="flex items-center gap-1 text-blue-600 font-black text-sm">
                <RiMoneyDollarCircleLine size={16} />$
                {pharmacy.total_revenue.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gray-50 rounded-2xl p-3 flex flex-col gap-1">
                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">
                  Órdenes
                </span>
                <span className="text-gray-800 font-black">
                  {pharmacy.total_orders}
                </span>
              </div>
              <div className="bg-blue-50/50 rounded-2xl p-3 flex flex-col gap-1 border border-blue-100/50">
                <span className="text-[9px] font-bold text-blue-400 uppercase tracking-wider">
                  Ingreso
                </span>
                <span className="text-blue-700 font-black">
                  ${pharmacy.total_revenue.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
