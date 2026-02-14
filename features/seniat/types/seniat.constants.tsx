import { FilterConfig } from "@/components/shared/dataTable/FilterGeneral";

export interface SeniatOrder {
  id: string;
  nombres: string;
  direccion: string;
  fecha_hora: string;
  tipo_venta: string;
  status: "Completado" | "Cancelado";
}

export const COLUMNS_SENIAT = [
  { header: "ID", key: "id" },
  { header: "NOMBRES", key: "nombres" },
  { header: "DIRECCIÓN", key: "direccion" },
  { header: "FECHA/HORA", key: "fecha_hora" },
  { header: "TIPO DE VENTA", key: "tipo_venta" },
  {
    header: "STATUS",
    key: "status",
    render: (item: SeniatOrder) => (
      <span
        className={`px-3 py-1 rounded-full text-xs font-bold ${
          item.status === "Completado"
            ? "bg-emerald-100 text-emerald-700"
            : "bg-red-100 text-red-700"
        }`}
      >
        {item.status.toUpperCase()}
      </span>
    ),
  },
];

export const FILTER_CONFIG_SENIAT: FilterConfig[] = [
  {
    key: "periodo",
    label: "Por periodo",
    type: "select",
    options: ["Hoy", "Esta semana", "Este mes", "Este año"],
  },
  {
    key: "sort",
    label: "Por ordenes A-Z",
    type: "select",
    options: ["A-Z", "Z-A"],
  },
  {
    key: "dateRange",
    label: "Por fecha",
    type: "date-range",
  },
];
