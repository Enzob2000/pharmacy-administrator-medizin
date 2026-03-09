import React from "react";
import { ApiText } from "@/features/general/grupos/components/ApiText";

// 1. Interfaz fiel a los datos que recibes del // console.log
export interface Agente {
  id: string;
  agentUsername: string; // "pepe"
  email: string;
  groupName: string;
  groupId: string;
  pharmacyId: string;
  pharmacyName: string;
  role: string; // "admin"
  phoneNumber: string;
  sanitaryRegistrationNumber: string;
  mppRegistration: string;
  permits: string[];
}

export const columns = [
  {
    header: "NOMBRE DEL AGENTE",
    key: "agentUsername", // Usamos agentUsername porque ahí viene "pepe"
  },
  {
    header: "USUARIO",
    key: "agentUsername", // Tal cual pediste, se repite el campo de usuario
  },
  {
    header: "GRUPO",
    key: "groupName",
  },
  {
    header: "ROL",
    key: "role", // El valor "admin"
  },
];
