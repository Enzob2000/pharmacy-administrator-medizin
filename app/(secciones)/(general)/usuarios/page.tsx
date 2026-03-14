"use client";

import { useState } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import { getUsuariosColumns } from "@/features/general/usuarios/types/usuarios.constants";
import { CrearUsuarioModal } from "@/features/general/usuarios/components/CrearUsuarioModal";
import { useApiQuery } from "@/hooks/useApi";
import { useAuthStore } from "@/store/useAuthStore";
import { RiUserAddLine, RiRestartLine } from "react-icons/ri";
import { usePermissions } from "@/hooks/usePermissions";
import api from "@/lib/axios";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { UsuarioDetalleModal } from "@/features/general/usuarios/components/UsuarioDetalleModal";
import { DeleteConfirmDialog } from "@/components/shared/modals/DeleteConfirmDialog";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export default function UsuariosPage() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [notification, setNotification] = useState<{
    show: boolean;
    type: "success" | "error";
    title: string;
    message: string;
  }>({
    show: false,
    type: "success",
    title: "",
    message: "",
  });

  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState<{
    show: boolean;
    user: any;
  }>({ show: false, user: null });

  const profile = useAuthStore((s) => s.profile);
  const { canManageUsers } = usePermissions();

  // Cargamos los usuarios del grupo
  const { data, isLoading, refetch } = useApiQuery<any[]>(
    ["usuarios-list", profile?.id_group],
    `/admin/PharmacyGroup/allusersPharmacyGroup/${profile?.id_group}`,
    { enabled: !!profile?.id_group },
  );

  /**
   * Mutación para eliminación robusta de usuarios
   */
  const { mutate: deleteUser, isPending: isDeleting } = useMutation({
    mutationFn: async (user: any) => {
      const payload = {
        username: user.credentials?.user,
        id_group: user.id_group || profile?.id_group,
      };
      await api.post("/admin/PharmacyGroup/deleteuserPharmacyGroup", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["usuarios-list"] });
      setNotification({
        show: true,
        type: "success",
        title: "Usuario Eliminado",
        message: "El acceso ha sido revocado correctamente.",
      });
      setDeleteDialog({ show: false, user: null });
    },
    onError: (err: any) => {
      console.error("Error al eliminar usuario:", err);
      const errorMsg =
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message || "No se pudo completar la operación";

      setNotification({
        show: true,
        type: "error",
        title: "Error al eliminar",
        message: errorMsg,
      });
      setDeleteDialog({ show: false, user: null });
    },
  });

  const handleDeleteUser = (user: any) => {
    setDeleteDialog({
      show: true,
      user: user,
    });
  };

  const handleOpenDetail = (user: any) => {
    setSelectedUser(user);
    setIsDetailOpen(true);
  };

  // Obtenemos las columnas base (Responsable, RIF, Permisos, Teléfono)
  const columns = getUsuariosColumns();

  // Evitamos que el usuario logueado se vea a sí mismo para no auto-eliminarse
  const filteredUsers = (data || []).filter(
    (u) => u.credentials?.user !== profile?.email,
  );

  console.log("Datos: ", JSON.stringify(profile, null, 2));

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-8 p-4 md:p-8 animate-in fade-in duration-700">
        <div className="flex justify-between items-end px-4">
          <div>
            <h1 className="text-3xl font-black text-slate-800 tracking-tight">
              Usuarios de Gestión
            </h1>
            <p className="text-slate-500 font-medium">
              Administrando accesos para:{" "}
              <span className="text-blue-600 font-bold">
                {profile?.name_group}
              </span>
            </p>
          </div>
        </div>

        <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden transition-all hover:shadow-md">
          <DataTable
            data={filteredUsers}
            columns={columns}
            loading={isLoading}
            emptyTitle="No hay usuarios registrados"
            emptyDescription="No se encontraron colaboradores asignados a este grupo regional."
            // Estas funciones son ejecutadas por el DataTable en cada fila
            onDelete={handleDeleteUser}
            onView={handleOpenDetail}
            actions={[
              {
                label: "Refrescar",
                icon: <RiRestartLine size={18} />,
                onClick: () => refetch(),
                className:
                  "bg-slate-50 text-slate-500 hover:bg-slate-100 border-none shadow-none rounded-2xl",
              },
              {
                label: "Añadir Usuario",
                icon: <RiUserAddLine size={18} />,
                onClick: () => setIsModalOpen(true),
                className:
                  "bg-blue-600 text-white hover:bg-blue-700 rounded-2xl shadow-lg shadow-blue-200 px-6",
              },
            ]}
          />
        </div>
      </div>

      <CrearUsuarioModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />

      <UsuarioDetalleModal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        user={selectedUser}
      />

      <NotificationDialog
        isOpen={notification.show}
        type={notification.type}
        title={notification.title}
        message={notification.message}
        onClose={() => setNotification({ ...notification, show: false })}
      />

      <DeleteConfirmDialog
        isOpen={deleteDialog.show}
        title="Revocar Acceso"
        itemName={
          deleteDialog.user?.proprietary?.name ||
          deleteDialog.user?.credentials?.user ||
          ""
        }
        onClose={() => setDeleteDialog({ show: false, user: null })}
        onConfirm={() => deleteDialog.user && deleteUser(deleteDialog.user)}
        isLoading={isDeleting}
      />
    </DashboardLayout>
  );
}
