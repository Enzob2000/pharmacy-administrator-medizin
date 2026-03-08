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
    header: "Fecha",
    key: "fecha_factura",
    // Limpiamos el formato ISO: 2026-03-16T00:00:00Z -> 2026-03-16
    render: (item: any) => (
      <span className="font-medium text-slate-600">
        {item.fecha_factura ? item.fecha_factura.split("T")[0] : "---"}
      </span>
    ),
  },
  {
    header: "EMPRESA / PROVEEDOR",
    key: "nombre_empresa",
    render: (item: any) => (
      <span className="font-bold text-gray-700 uppercase">
        {item.nombre_empresa || "---"}
      </span>
    ),
  },
  {
    header: "RIF",
    key: "rif",
    render: (item: any) => (
      <span className="text-gray-500 font-medium">{item.rif || "---"}</span>
    ),
  },
  {
    header: "Nº Factura",
    key: "numero_factura",
    render: (item: any) => (
      <span className="text-gray-600 font-black">
        {item.numero_factura || "---"}
      </span>
    ),
  },
  {
    header: "Subtotal",
    key: "monto_total",
    headerClassName: "text-right",
    className: "text-right",
    render: (item: any) => (
      <span className="font-bold text-slate-800">
        ${" "}
        {(item.monto_total ?? 0).toLocaleString(undefined, {
          minimumFractionDigits: 2,
        })}
      </span>
    ),
  },
];

export const columnsChica = [
  {
    header: "Fecha",
    key: "fecha",
    // Aplicamos la misma limpieza para Caja Chica
    render: (item: any) => (
      <span className="font-medium text-slate-600">
        {item.fecha ? item.fecha.split("T")[0] : "---"}
      </span>
    ),
  },
  {
    header: "Nº Factura",
    key: "numero_factura",
    render: (item: any) => (
      <span className="text-gray-600 font-black">
        {item.numero_factura || "---"}
      </span>
    ),
  },
  {
    key: "monto",
    headerClassName: "text-right",
    className: "text-right",
    render: (item: any) => (
      <span className="font-bold text-slate-800">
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
