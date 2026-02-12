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
