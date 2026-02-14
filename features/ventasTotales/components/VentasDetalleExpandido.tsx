"use client";

interface BreakdownItem {
  name: string;
  amount: number;
}

interface VentasDetalleExpandidoProps {
  categories: BreakdownItem[];
  products: BreakdownItem[];
}

export function VentasDetalleExpandido({
  categories,
  products,
}: VentasDetalleExpandidoProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
      {/* Por Categorias */}
      <div className="space-y-4">
        <h4 className="text-xs font-black text-blue-600 uppercase tracking-widest border-l-2 border-blue-600 pl-3">
          Por Categorias
        </h4>
        <div className="space-y-2">
          {categories.map((cat, i) => (
            <div
              key={i}
              className="flex justify-between items-center p-3 bg-white rounded-xl shadow-sm border border-gray-50"
            >
              <span className="text-sm font-bold text-gray-600">
                {cat.name}
              </span>
              <span className="text-sm font-black text-gray-800">
                {cat.amount.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                })}{" "}
                BsS
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Por Productos */}
      <div className="space-y-4">
        <h4 className="text-xs font-black text-purple-600 uppercase tracking-widest border-l-2 border-purple-600 pl-3">
          Por Productos
        </h4>
        <div className="space-y-2">
          {products.map((prod, i) => (
            <div
              key={i}
              className="flex justify-between items-center p-3 bg-white rounded-xl shadow-sm border border-gray-50"
            >
              <span className="text-sm font-bold text-gray-600">
                {prod.name}
              </span>
              <span className="text-sm font-black text-gray-800">
                {prod.amount.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                })}{" "}
                BsS
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
