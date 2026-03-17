export interface FacturaResumen {
  id: string;
  tipo_caja: string;
  numero_facturas: number;
  monto: number;
  monto_total: number;
  subtotal: number;
  fecha_factura?: string;
  fecha?: string;
  numero_factura?: string | number;
}

export const columns = [
  {
    header: "FECHA",
    key: "fecha_factura",
    align: "left" as const,
    headerClassName:
      "text-left px-6 text-[10px] font-black text-white uppercase tracking-widest w-[15%]",
    className: "text-left px-6 py-4 w-[15%]",
    render: (item: any) => (
      <span className="font-bold text-gray-800 text-xs">
        {item.detalles_factura?.fecha_factura
          ? item.detalles_factura.fecha_factura.split("T")[0]
          : item.fecha_registro.split("T")[0]}
      </span>
    ),
  },
  {
    header: "EMPRESA / PROVEEDOR",
    key: "nombre_empresa",
    align: "left" as const,
    headerClassName:
      "text-left px-6 text-[10px] font-black text-white uppercase tracking-widest w-[40%]",
    className: "text-left px-6 py-4 w-[40%]",
    render: (item: any) => (
      <span className="font-bold text-gray-800 text-xs uppercase">
        {item.concepto || item.detalles_factura?.nombre_empresa || "---"}
      </span>
    ),
  },
  {
    header: "RIF / DOCUMENTO",
    key: "rif",
    align: "center" as const,
    headerClassName:
      "text-center px-6 text-[10px] font-black text-white uppercase tracking-widest w-[20%]",
    className: "text-center px-6 py-4 w-[20%]",
    render: (item: any) => (
      <span className="text-gray-500 font-bold text-xs">
        {item.detalles_factura?.rif || "---"}
      </span>
    ),
  },
  {
    header: "MONTO TOTAL",
    key: "monto",
    align: "right" as const,
    headerClassName:
      "text-right px-10 text-[10px] font-black text-white uppercase tracking-widest w-[25%]",
    className: "text-right px-10 py-4 w-[25%]",
    render: (item: any) => (
      <span className="font-black text-gray-800 text-sm">
        ${" "}
        {(item.monto ?? 0).toLocaleString(undefined, {
          minimumFractionDigits: 2,
        })}
      </span>
    ),
  },
];

export const columnsChica = [
  {
    header: "FECHA",
    key: "fecha",
    align: "left" as const,
    headerClassName:
      "text-left px-6 text-[10px] font-black text-white uppercase tracking-widest w-[20%]",
    className: "text-left px-6 py-4 w-[20%]",
    render: (item: any) => (
      <span className="font-bold text-gray-800 text-xs">
        {item.fecha_registro.split("T")[0]}
      </span>
    ),
  },
  {
    header: "CONCEPTO",
    key: "concepto",
    align: "left" as const,
    headerClassName:
      "text-left px-6 text-[10px] font-black text-white uppercase tracking-widest w-[50%]",
    className: "text-left px-6 py-4 w-[50%]",
    render: (item: any) => (
      <span className="font-bold text-gray-800 text-xs uppercase">
        {item.concepto || "---"}
      </span>
    ),
  },
  {
    header: "MONTO",
    key: "monto",
    align: "right" as const,
    headerClassName:
      "text-right px-10 text-[10px] font-black text-white uppercase tracking-widest w-[30%]",
    className: "text-right px-10 py-4 w-[30%]",
    render: (item: any) => (
      <span className="font-black text-gray-800 text-sm">
        ${" "}
        {(item.monto ?? 0).toLocaleString(undefined, {
          minimumFractionDigits: 2,
        })}
      </span>
    ),
  },
];

export const FILTER_CONFIG = [
  {
    key: "tipo_caja",
    label: "Tipo de caja",
    type: "select" as const,
    options: [
      { label: "General", value: "GENERAL" },
      { label: "Chica", value: "CHICA" },
    ],
  },
  {
    key: "fecha",
    label: "Por fecha",
    type: "date" as const,
  },
  {
    key: "monto",
    label: "Monto",
    type: "search" as const,
  },
];
