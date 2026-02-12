import React from "react";
import { FilterConfig } from "@/components/shared/dataTable/FilterGeneral";

export interface Usuario {
  _id: string;
  id: string;
  full_name: string;
  cedula: string;
  email: string;
  phone_number: string;
  registration_date: string;
  delivery_status: "Pendiente" | "Completado" | "Cancelado" | "En Proceso";
  saldo: number;
}

export const columns = [
  {
    header: "Nombre Completo",
    key: "full_name",
  },
  {
    header: "Cédula / RIF",
    key: "cedula",
    render: (item: any) => item.cedula || item.rif || "N/A",
  },
  {
    header: "Contacto",
    key: "email",
    render: (item: Usuario) => (
      <div className="flex flex-col text-xs">
        <span className="font-medium text-gray-900">{item.email}</span>
        <span className="text-gray-500">{item.phone_number}</span>
      </div>
    ),
  },
  {
    header: "Fecha de Registro",
    key: "registration_date",
    render: (item: Usuario) =>
      item.registration_date
        ? new Date(item.registration_date).toLocaleDateString("es-VE")
        : "No registrada",
  },
  {
    header: "Saldo",
    key: "saldo",
    render: (item: Usuario) => (
      <span className="font-mono font-bold text-indigo-600">
        {new Intl.NumberFormat("es-VE", {
          style: "currency",
          currency: "USD",
        }).format(item.saldo)}
      </span>
    ),
  },
  {
    header: "Estado",
    key: "delivery_status",
    render: (item: Usuario) => {
      const colors: Record<string, string> = {
        Completado: "bg-emerald-100 text-emerald-700 border-emerald-200",
        Cancelado: "bg-red-100 text-red-700 border-red-200",
        Pendiente: "bg-amber-100 text-amber-700 border-amber-200",
        "En Proceso": "bg-blue-100 text-blue-700 border-blue-200",
      };

      return React.createElement(
        "span",
        {
          className: `px-2 py-1 rounded-full text-[10px] font-bold border ${colors[item.delivery_status] || "bg-gray-100 text-gray-600"}`,
        },
        item.delivery_status || "Desconocido",
      );
    },
  },
];

export const FILTER_CONFIG: FilterConfig[] = [
  {
    key: "registration_date",
    label: "Fecha de Registro",
    type: "date",
  },
  {
    key: "delivery_status",
    label: "Estado de Entrega",
    type: "select",
    options: [
      { label: "Completado", value: "Completado" },
      { label: "Cancelado", value: "Cancelado" },
      { label: "Pendiente", value: "Pendiente" },
    ],
  },
];
