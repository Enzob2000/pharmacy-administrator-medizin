import React from "react";
import { ApiText } from "@/features/grupos/components/ApiText";

export interface Farmacia {
  id_pharmacy: string;
  name: string;
  id_group: string;
  health_code: string;
  rif: string;
  payment: {
    name: string;
    cedula: string;
    bank_account: string;
  };
}

export const columns = [
  { header: "Nombre de la Farmacia", key: "name" },
  { header: "RIF Empresarial", key: "rif" },
  { header: "Ubicación", key: "health_code" },
];

export const FILTER_CONFIG = [
  {
    key: "id_group",
    label: "Grupos",
    type: "select" as const,
    endpoint: "/admin/PharmacyGroup/groupsPharmacy",
    optionKey: "name_group",
    valueKey: "id",
  },
];
