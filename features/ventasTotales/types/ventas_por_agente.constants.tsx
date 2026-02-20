import { FilterConfig } from "@/components/shared/dataTable/FilterGeneral";

export interface AgentStat {
  id: string; // Will use name_agent as id for key purposes if id is not present
  name: string; // name_agent
  categories_count: number;
  total_sales: number; // Sum of categories total
  // Details for expansion
  categories: { name: string; amount: number }[]; // category -> name, total -> amount
  products: { name: string; amount: number }[]; // Keeping this for compatibility, though API might not return it yet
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
