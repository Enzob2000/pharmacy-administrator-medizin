"use client";

import { useState, useCallback, useRef, useMemo } from "react";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import DashboardLayout from "@/components/ui/layout/layout";
import {
  columns,
  Farmacia,
  FILTER_CONFIG,
} from "@/features/general/farmacias/types/farmacias.constants";
import { FilterGeneral } from "@/components/shared/dataTable/FilterGeneral";
import { VerFarmaciaModal } from "@/features/general/farmacias/components/VerFarmaciaModal";
import { useApiQuery } from "@/hooks/useApi";
import { RiRestartLine } from "react-icons/ri";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { DeleteConfirmDialog } from "@/components/shared/modals/DeleteConfirmDialog";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { useAuthStore } from "@/store/useAuthStore";

export default function FarmaciasPage() {
  const { profile } = useAuthStore();
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState<any>({});
  const [isAddingPharmacy, setIsAddingPharmacy] = useState(false);
  const [selectedPharmacy, setSelectedPharmacy] = useState<any>(null);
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
  console.log("ID DE GRUPO", groupId);

  const { data, isLoading, error, refetch } = useApiQuery<Farmacia[]>(
    ["farmacias", groupId],
    `/admin/Pharmacy/searchpharmacyforgroup/${groupId}`,
  );

  const { mutate: deletePharmacy, isPending: isDeleting } = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/admin/Pharmacy/deletepharmacy/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["farmacias"] });
      setNotification({
        show: true,
        type: "success",
        title: "Farmacia Eliminada",
        message: "La farmacia ha sido eliminada correctamente.",
      });
      setDeleteDialog({ show: false, id: null, name: "" });
    },
    onError: (err: any) => {
      setNotification({
        show: true,
        type: "error",
        title: "Error",
        message:
          err.response?.data?.message || "No se pudo eliminar la farmacia.",
      });
    },
  });

  const handleDelete = (item: Farmacia) => {
    setDeleteDialog({ show: true, id: item.id, name: item.name });
  };

  const handleFilterChange = useCallback((newFilters: any) => {
    setFilters((prev: any) => {
      if (JSON.stringify(prev) === JSON.stringify(newFilters)) return prev;
      return newFilters;
    });
  }, []);

  const dynamicFilterConfig = useMemo(() => {
    if (!data) return FILTER_CONFIG;

    const moduleSet = new Set<string>();
    data.forEach((pharmacy) => {
      if (pharmacy.active_modules) {
        pharmacy.active_modules.forEach((mod) => moduleSet.add(mod));
      }
    });

    const dynamicModuleOptions = Array.from(moduleSet).map((mod) => {
      const label =
        mod === "DigitalBilling"
          ? "Facturación"
          : mod === "Accounting"
            ? "Contabilidad"
            : mod.charAt(0).toUpperCase() + mod.slice(1).toLowerCase();
      return { label, value: mod };
    });

    return FILTER_CONFIG.map((config) => {
      if (config.key === "active_modules") {
        return {
          ...config,
          options: dynamicModuleOptions,
        };
      }
      return config;
    });
  }, [data]);

  return (
    <DashboardLayout>
      <div className="p-4 md:p-10">
        <DataTable
          data={data || []}
          loading={isLoading}
          error={error}
          columns={columns}
          onView={(item) => setSelectedPharmacy(item)}
          // onEdit={(item: any) => console.log("Editando", item.name)}
          onDelete={handleDelete}
          filterFn={(item, filter, search) => {
            const s = search.toLowerCase();
            const matchesSearch =
              !search ||
              item.name.toLowerCase().includes(s) ||
              item.rif.toLowerCase().includes(s) ||
              (item.health_code &&
                item.health_code.toLowerCase().includes(s)) ||
              (item.name_group && item.name_group.toLowerCase().includes(s)) ||
              (item.active_modules &&
                item.active_modules.some((mod) => {
                  const translated =
                    mod === "DigitalBilling"
                      ? "facturación"
                      : mod === "Accounting"
                        ? "contabilidad"
                        : mod.toLowerCase();
                  return (
                    translated.includes(s) || mod.toLowerCase().includes(s)
                  );
                }));

            const matchesStatus =
              !filter.status ||
              filter.status.length === 0 ||
              filter.status.includes(item.status);

            const matchesModules =
              !filter.active_modules ||
              filter.active_modules.length === 0 ||
              (item.active_modules &&
                filter.active_modules.some((m: string) =>
                  item.active_modules.includes(m),
                ));

            return matchesSearch && matchesStatus && matchesModules;
          }}
          filterComponent={
            <FilterGeneral
              config={dynamicFilterConfig}
              onFilterChange={handleFilterChange}
              onResetRef={(fn) => {
                resetFiltersRef.current = fn;
              }}
            />
          }
          externalFilters={filters}
          // onResetFilters={() => resetFiltersRef.current?.()}
          emptyTitle="No se encontraron farmacias"
          emptyDescription="Intenta ajustar los filtros o añade una nueva farmacia"
          actions={[
            {
              label: "Refrescar",
              icon: <RiRestartLine size={20} />,
              onClick: () => refetch(),
              className: "bg-emerald-500 text-white hover:bg-emerald-600",
            },
          ]}
        />

        <VerFarmaciaModal
          isOpen={!!selectedPharmacy}
          onClose={() => setSelectedPharmacy(null)}
          data={selectedPharmacy}
        />

        <DeleteConfirmDialog
          isOpen={deleteDialog.show}
          title="Eliminar Farmacia"
          itemName={deleteDialog.name}
          onClose={() => setDeleteDialog({ show: false, id: null, name: "" })}
          onConfirm={() => deleteDialog.id && deletePharmacy(deleteDialog.id)}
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
