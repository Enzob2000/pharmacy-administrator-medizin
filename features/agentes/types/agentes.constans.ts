import React from "react";
import { ApiText } from "@/features/grupos/components/ApiText";

export interface Agente {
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
  { header: "NOMBRE DEL AGENTE", key: "name" },
  { header: "CARGOS", key: "positions" }, // Will map to positions/role
  { header: "USUARIO", key: "username" },
  { header: "CONTRASEÑA", key: "password" },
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
