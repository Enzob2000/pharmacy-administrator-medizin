export interface DateRange {
  start: string;
  end: string;
}

export interface PharmacyDetail {
  id: string;
  name: string;
  total_orders: number;
  total_revenue: number;
}

export interface GrupoReporte {
  id: string;
  name_group: string;
  total_ingresado: number;
  pharmacy_details: PharmacyDetail[];
}

export const AGENT_COLUMNS_CONFIG = [
  { header: "Agente", key: "nombre_agente" },
  { header: "Total Ingresado", key: "total_usd" },
  { header: "GRUPO", key: "name_group" },
];

export const COLUMNS_CONFIG = [
  { header: "Grupo", key: "name_group" },
  { header: "Farmacias", key: "pharmacies_count" },
  { header: "Total Ingresado", key: "total_ingresado" },
];

export const SUB_COLUMNS_CONFIG = [
  { header: "Nombre de Farmacia", key: "name" },
  { header: "Órdenes", key: "total_orders" },
  { header: "Total Ingresado", key: "total_revenue" },
];

export interface ReporteCierres {
  id_agente?: string;
  nombre_agente: string;
  efectivo_bs: number;
  divisas_usd: number;
  tarjetas_bs: number;
  pago_movil_bs: number;
  biopago_bs: number;
  total_bs: number;
  total_usd: number;
}
