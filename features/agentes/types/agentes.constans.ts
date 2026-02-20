import React from "react";
import { ApiText } from "@/features/grupos/components/ApiText";

// 1. Interfaz fiel a los datos que recibes del console.log
export interface Agente {
  id: string;
  agentUsername: string; // "pepe"
  email: string;
  groupName: string;
  groupId: string;
  pharmacyId: string;
  pharmacyName: string;
  role: string;        // "admin"
  phoneNumber: string;
  sanitaryRegistrationNumber: string;
  mppRegistration: string;
  permits: string[];
}

export const columns = [
  { 
    header: "NOMBRE DEL AGENTE", 
    key: "agentUsername" // Usamos agentUsername porque ahí viene "pepe"
  },
  { 
    header: "USUARIO", 
    key: "agentUsername" // Tal cual pediste, se repite el campo de usuario
  },
  {
    header: "ROL",
    key: "role" // El valor "admin"
  }
];

export const FILTER_CONFIG = [
  {
    key: "groupId", 
    label: "Grupos",
    type: "select" as const,
    endpoint: "/admin/PharmacyGroup/groupsPharmacy",
    optionKey: "name_group",
    valueKey: "id",
  },
];