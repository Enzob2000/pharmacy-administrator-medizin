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
  role: string;
  phoneNumber: string;
  sanitaryRegistrationNumber: string;
  mppRegistration: string;
  permits: string[];
}

export const columns = [
  {
    header: "NOMBRE DEL AGENTE",
    key: "agentUsername",
  },
  {
    header: "USUARIO",
    key: "agentUsername",
  },
  {
    header: "Grupo",
    key: "id",
    render: (item: Agente) =>
      React.createElement(ApiText, {
        id: item.groupId,
        endpoint: "/admin/PharmacyGroup/namegroup",
        queryKey: "group-name",
        field: "name_group",
      }),
  },
  {
    header: "ROL",
    key: "role",
  },
  {
    header: "PERMISOS",
    key: "permits",
    render: (item: Agente, opts?: { onView?: any }) => {
      // Recibimos onView si tu DataTable lo provee
      const onView = opts?.onView;
      const displayLimit = 3;
      const permits = item.permits || [];
      const hasMore = permits.length > displayLimit;

      return (
        <div className="flex items-center gap-1.5">
          {permits.slice(0, displayLimit).map((perm, idx) => (
            <span
              key={idx}
              className="text-[9px] font-black uppercase tracking-tighter bg-gray-100 text-gray-500 px-2 py-1 rounded-md border border-gray-200"
            >
              {perm}
            </span>
          ))}

          {hasMore && (
            <button
              onClick={(e) => {
                e.stopPropagation(); // Evita conflictos con la fila
                if (onView) onView(item);
              }}
              className="text-[9px] font-black bg-blue-600 text-white px-2 py-1 rounded-md shadow-sm hover:bg-blue-700 hover:scale-110 transition-all active:scale-95 cursor-pointer"
            >
              +{permits.length - displayLimit}
            </button>
          )}
        </div>
      );
    },
  },
];
