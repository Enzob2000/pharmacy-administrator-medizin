import { FilterConfig } from "@/components/shared/dataTable/FilterGeneral";

export interface AgentStat {
  id: string;
  name: string;
  categories_count: number;
  total_sales: number;
  rate: number;
  categories: { name: string; amount: number }[];
  products: { name: string; amount: number }[];
}

export const COLUMNS_AGENT_STATS = [
  { header: "NOMBRE DEL AGENTE", key: "name" },
  {
    header: "POR CATEGORIAS",
    key: "categories_count",
    render: (item: AgentStat) => (
      <span className="text-gray-600 font-medium">
        {item.categories_count} Categorías
      </span>
    ),
  },
  {
    header: "VENTAS TOTALES",
    key: "total_sales",
    render: (item: AgentStat) => (
      <div className="flex flex-col">
        <span className="font-black text-blue-600 text-lg">
          $
          {item.total_sales.toLocaleString("en-US", {
            minimumFractionDigits: 2,
          })}{" "}
          USD
        </span>
        <span className="text-[10px] text-gray-400 font-bold">
          {(item.total_sales * item.rate).toLocaleString("es-VE", {
            minimumFractionDigits: 2,
            useGrouping: false,
          })}{" "}
          BsS
        </span>
      </div>
    ),
  },
];

// Configuración de filtros replicada de Órdenes pero para Estadísticas de Agente
export const FILTER_CONFIG: FilterConfig[] = [
  {
    key: "id_group",
    label: "Grupos",
    type: "select",
    endpoint: "/admin/PharmacyGroup/groupsPharmacy",
    optionKey: "name_group",
    valueKey: "id",
  },
  {
    key: "date", // Este debe coincidir con la lógica de tu página para filtrar
    label: "Rango de Fecha",
    type: "date-range",
  },
];
