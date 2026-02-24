"use client";

import {
  HiOutlineCurrencyDollar, // Para Ventas Totales
  HiOutlineReceiptTax, // Para Comisión
  HiOutlineTrendingUp, // Para Ganancias
} from "react-icons/hi";

interface StatItemProps {
  label: string;
  value: string;
  secondaryValue?: string;
  count?: number;
  icon: React.ReactNode;
  color: string;
}

function StatItem({
  label,
  value,
  secondaryValue,
  count,
  icon,
  color,
}: StatItemProps) {
  return (
    <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 flex items-center gap-5 flex-1 min-w-[320px] transition-all hover:shadow-md">
      <div
        className={`p-4 ${color} rounded-2xl text-white shadow-lg flex items-center justify-center`}
      >
        {icon}
      </div>
      <div className="flex flex-col">
        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">
          {label}
        </span>
        <div className="flex flex-col">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-gray-800 tracking-tight">
              {value}
            </span>
            {count !== undefined && (
              <span className="text-[10px] font-bold text-blue-500 bg-blue-50 px-2 py-0.5 rounded-full">
                {count} Ordenes
              </span>
            )}
          </div>
          {secondaryValue && (
            <span className="text-xs font-bold text-blue-500 opacity-80">
              {secondaryValue}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export function VentasStatsSummary({
  totalSalesBS,
  totalSalesUSD,
  totalOrders,
}: {
  totalSalesBS?: number;
  totalSalesUSD?: number;
  totalOrders?: number;
}) {
  const iconSize = 28;

  return (
    <div className="flex w-fit gap-6 mb-10">
      <StatItem
        label="Ventas Totales"
        value={`$${(totalSalesUSD || 0).toLocaleString("en-US", {
          minimumFractionDigits: 2,
        })} USD`}
        secondaryValue={`${(totalSalesBS || 0).toLocaleString("es-VE", {
          minimumFractionDigits: 2,
          useGrouping: false,
        })} BS`}
        count={totalOrders}
        icon={<HiOutlineCurrencyDollar size={iconSize} />}
        color="bg-blue-600"
      />
      {/* <StatItem
        label="Comisión"
        value="12,000 BsS"
        icon={<HiOutlineReceiptTax size={iconSize} />}
        color="bg-purple-600"
      />
      <StatItem
        label="Ganancias"
        value="40,000 BsS"
        icon={<HiOutlineTrendingUp size={iconSize} />}
        color="bg-emerald-600"
      /> */}
    </div>
  );
}
