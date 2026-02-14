"use client";

import { useState } from "react";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import DashboardLayout from "@/components/ui/layout/layout";
import { COLUMNS_PERMISOS } from "@/features/permisos/types/permisos.constants";
import { RiRestartLine } from "react-icons/ri";

export default function PermisosPage() {
  const [isAdding, setIsAdding] = useState(false);

  // Mock data based on the image provided
  const data = [
    {
      id: "1",
      nombre: "ACTA CONSTITUTIVA",
      fecha_registro: "15/02/2025",
      comprobante: "00015852434",
    },
    {
      id: "2",
      nombre: "BOMBEROS",
      fecha_registro: "15/02/2025",
      comprobante: "25521494610",
    },
    {
      id: "3",
      nombre: "RIF",
      fecha_registro: "12/02/2025",
      comprobante: "01200632066852069520",
    },
  ];

  return (
    <DashboardLayout>
      <div className="p-4 md:p-10">
        <div className="mb-6 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">
            Todos mis permisos
          </h1>
        </div>

        <DataTable
          data={data}
          columns={COLUMNS_PERMISOS}
          emptyTitle="No se encontraron permisos"
          emptyDescription="Añade un nuevo permiso para empezar"
          onView={(item) => console.log("Ver más", item)}
          actions={[
            {
              label: "Refrescar",
              icon: <RiRestartLine size={20} />,
              onClick: () => console.log("Refrescando..."),
              className: "bg-emerald-500 text-white hover:bg-emerald-600",
            },
            {
              label: "Añadir permiso",
              onClick: () => setIsAdding(true),
            },
          ]}
        />
      </div>
    </DashboardLayout>
  );
}
