import { ItemFinanciero } from "@/features/contable/types/activos.constans";

// Columnas para la tabla de Otros Ingresos
export const columnsOtrosIngresos = [
  {
    header: "CONCEPTO / NOMBRE",
    key: "nombre",
    className:
      "py-5 px-10 text-[14px] font-black text-[#0061FF] uppercase tracking-tighter",
    render: (item: ItemFinanciero) => (
      <span className="font-bold text-gray-700 uppercase">{item.nombre}</span>
    ),
  },
  {
    header: "MONTO RECIBIDO",
    key: "monto",
    headerClassName: "text-right px-10",
    className: "text-right px-10 py-5 font-black text-gray-600",
    render: (item: ItemFinanciero) => (
      <span>
        ${" "}
        {Number(item.monto).toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}{" "}
        USD
      </span>
    ),
  },
];

export const columnsDescuentos = [
  {
    header: "CONCEPTO / NOMBRE",
    key: "nombre",
    className:
      "py-5 px-10 text-[14px] font-black text-[#FB7185] uppercase tracking-tighter",
    render: (item: ItemFinanciero) => (
      <span className="font-bold text-gray-700 uppercase">{item.nombre}</span>
    ),
  },
  {
    header: "MONTO DESCUENTO",
    key: "monto",
    headerClassName: "text-right px-10",
    className: "text-right px-10 py-5 font-black text-gray-600",
    render: (item: ItemFinanciero) => (
      <span>
        ${" "}
        {Number(item.monto).toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}{" "}
        USD
      </span>
    ),
  },
];

// Configuración de filtros si planeas usarlos en el futuro
export const FILTER_CONFIG_INGRESOS = {
  searchKey: "nombre",
  placeholder: "Buscar por concepto...",
};
