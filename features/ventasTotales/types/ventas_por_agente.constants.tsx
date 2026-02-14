import { FilterConfig } from "@/components/shared/dataTable/FilterGeneral";

export interface AgentStat {
  id: string;
  name: string;
  categories_count: number;
  total_sales: number;
  // Details for expansion
  categories: { name: string; amount: number }[];
  products: { name: string; amount: number }[];
}

export const COLUMNS_AGENT_STATS = [
  { header: "NOMBRE DEL AGENTE", key: "name" },
  { header: "POR CATEGORIAS", key: "categories_count" },
  {
    header: "VENTAS TOTALES",
    key: "total_sales",
    render: (item: AgentStat) => (
      <span className="font-bold">
        {item.total_sales.toLocaleString("en-US", { minimumFractionDigits: 2 })}{" "}
        BsS
      </span>
    ),
  },
];

export const FILTER_CONFIG_AGENT_STATS: FilterConfig[] = [
  {
    key: "dateRange",
    label: "Fecha",
    type: "date-range",
  },
  {
    key: "saleType",
    label: "Tipo de venta",
    type: "select",
    options: ["Local", "Delivery", "Pickup"],
  },
  {
    key: "orderStatus",
    label: "Estado del pedido",
    type: "select",
    options: ["Completado", "Cancelado", "Pendiente"],
  },
];
