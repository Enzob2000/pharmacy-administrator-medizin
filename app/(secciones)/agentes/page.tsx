"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import DashboardLayout from "@/components/ui/layout/layout";
import {
  columns,
  Agente,
  FILTER_CONFIG,
} from "@/features/agentes/types/agentes.constans";
import { FilterGeneral } from "@/components/shared/dataTable/FilterGeneral";
import { CrearAgenteModal } from "@/features/agentes/components/CrearAgenteModal";
import { useApiQuery } from "@/hooks/useApi";
import { RiRestartLine } from "react-icons/ri";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { DeleteConfirmDialog } from "@/components/shared/modals/DeleteConfirmDialog";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { useAuthStore } from "@/store/useAuthStore";
import axios from "axios";

export default function AgentesPage() {
  const { profile } = useAuthStore();
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState({});
  const [isAddingAgent, setIsAddingAgent] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<any>(null);
  const resetFiltersRef = useRef<(() => void) | null>(null);
  const [notification, setNotification] = useState<{
    show: boolean;
    type: "success" | "error";
    title: string;
    message: string;
  }>({ show: false, type: "success", title: "", message: "" });

  const [deleteDialog, setDeleteDialog] = useState<{
    show: boolean;
    id: string | null;
    name: string;
  }>({ show: false, id: null, name: "" });

  const groupId = useAuthStore((state) => state.profile?.id_group);

  // 2. Pasarlo al hook
  const { data, isLoading, error, refetch } = useApiQuery<any[]>(
    ["agentes", groupId],
    `/admin/Agent/search_agent_by_group/${groupId}`,
  );

  //   console.log("--- Estado de la Query de Agentes ---");
  // console.log("Datos (data):", data);
  // console.log("Cargando (isLoading):", isLoading);
  // console.log("Error:", error);
  // console.log("-------------------------------------");

  const { mutate: deleteAgent, isPending: isDeleting } = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/admin/Agent/delete/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agentes"] });
      setNotification({
        show: true,
        type: "success",
        title: "Agente Eliminado",
        message: "El agente ha sido eliminado correctamente.",
      });
      setDeleteDialog({ show: false, id: null, name: "" });
    },
    onError: (err: any) => {
      setNotification({
        show: true,
        type: "error",
        title: "Error",
        message:
          err.response?.data?.message || "No se pudo eliminar el agente.",
      });
    },
  });

  const handleDelete = (item: any) => {
    // // LOG DE VERIFICACIÓN
    // console.log("🛠️ Intentando eliminar item:", item);
    // console.log("🆔 ID detectado:", item.id);

    if (!item.id) {
      console.error("❌ Error: El item no tiene la propiedad 'id'");
      return;
    }

    setDeleteDialog({
      show: true,
      id: item.id,
      name: item.agentUsername,
    });
  };

  const handleFilterChange = useCallback((newFilters: any) => {
    setFilters((prev) => {
      if (JSON.stringify(prev) === JSON.stringify(newFilters)) return prev;
      return newFilters;
    });
  }, []);

  return (
    <DashboardLayout>
      <div className="p-4 md:p-10">
        <DataTable
          data={data || []}
          loading={isLoading}
          error={error}
          columns={columns}
          // onView={(item) => setSelectedAgent(item)}
          // onEdit={(item: any) => console.log("Editando", item.name)}
          onDelete={handleDelete}
          filterComponent={
            <FilterGeneral
              config={FILTER_CONFIG}
              onFilterChange={handleFilterChange}
              onResetRef={(fn) => {
                resetFiltersRef.current = fn;
              }}
            />
          }
          externalFilters={filters}
          onResetFilters={() => resetFiltersRef.current?.()}
          emptyTitle="No se encontraron agentes"
          emptyDescription="Intenta ajustar los filtros o añade un nuevo agente"
          actions={[
            {
              label: "Refrescar",
              icon: <RiRestartLine size={20} />,
              onClick: () => refetch(),
              className: "bg-emerald-500 text-white hover:bg-emerald-600",
            },
            {
              label: "Añadir Agente",
              onClick: () => setIsAddingAgent(true),
            },
          ]}
        />

        <CrearAgenteModal
          isOpen={isAddingAgent}
          onClose={() => setIsAddingAgent(false)}
        />

        <DeleteConfirmDialog
          isOpen={deleteDialog.show}
          title="Eliminar Agente"
          itemName={deleteDialog.name}
          onClose={() => setDeleteDialog({ show: false, id: null, name: "" })}
          onConfirm={() => deleteDialog.id && deleteAgent(deleteDialog.id)}
          isLoading={isDeleting}
        />

        <NotificationDialog
          isOpen={notification.show}
          type={notification.type}
          title={notification.title}
          message={notification.message}
          onClose={() => setNotification((prev) => ({ ...prev, show: false }))}
        />
      </div>
    </DashboardLayout>
  );
}
