"use client";

import { useState } from "react";
import { MultiStepModal } from "@/components/shared/modals/MultiStepModal";
import { FormInput } from "@/components/shared/modals/FormInput";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { useApiMutation } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import { usePharmacyStore } from "@/store/usePharmaciesStore";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  activeTab: string;
}

export default function RegistrarInventarioModal({
  isOpen,
  onClose,
  activeTab,
}: Props) {
  const queryClient = useQueryClient();
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  const [formData, setFormData] = useState({ categoria: "", cantidad: "" });
  const [notification, setNotification] = useState({
    show: false,
    type: "success" as "success" | "error",
    title: "",
    message: "",
  });

  const { mutate, isPending } = useApiMutation("post", "");

  const handleContinue = () => {
    if (!selectedPharmacy?.id || !formData.categoria || !formData.cantidad) {
      setNotification({
        show: true,
        type: "error",
        title: "Campos Incompletos",
        message: "Por favor rellene todos los campos.",
      });
      return;
    }

    // 1. Construcción de ID de documento
    const date = new Date();
    const id_doc = `${selectedPharmacy.id}_${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;

    // 2. Determinar endpoint según el Tab
    let endpointType = "medicamento";
    if (activeTab === "MATERIAL MÉDICO") endpointType = "material";
    if (activeTab === "MICELANIOS") endpointType = "miscelaneo";

    const url = `/admin/reportes/${id_doc}/activos/inventario/${endpointType}`;

    mutate(
      {
        url: url,
        body: {
          categoria: formData.categoria.toUpperCase(),
          cantidad: parseInt(formData.cantidad),
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["inventario-mensual"] });
          setNotification({
            show: true,
            type: "success",
            title: "¡Éxito!",
            message: `${activeTab} actualizado correctamente.`,
          });
          setFormData({ categoria: "", cantidad: "" });
        },
        onError: (err: any) => {
          setNotification({
            show: true,
            type: "error",
            title: "Error",
            message: err.response?.data?.message || "No se pudo registrar.",
          });
        },
      },
    );
  };

  return (
    <>
      <MultiStepModal
        isOpen={isOpen}
        onClose={onClose}
        title={`Agregar a ${activeTab}`}
        currentStep={1}
        totalSteps={1}
        onContinue={handleContinue}
        isSubmitting={isPending}
        continueLabel="Registrar"
      >
        <div className="space-y-5">
          <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
            <p className="text-[10px] text-blue-500 font-bold uppercase">
              Farmacia Actual:
            </p>
            <p className="text-sm font-semibold">{selectedPharmacy?.name}</p>
          </div>

          <FormInput
            label="Categoría: *"
            placeholder="Ej: BIENESTAR GENERAL"
            value={formData.categoria}
            onChange={(v) => setFormData({ ...formData, categoria: v })}
          />
          <FormInput
            label="Cantidad: *"
            type="number"
            placeholder="0"
            value={formData.cantidad}
            onChange={(v) => setFormData({ ...formData, cantidad: v })}
          />
        </div>
      </MultiStepModal>

      <NotificationDialog
        isOpen={notification.show}
        type={notification.type}
        title={notification.title}
        message={notification.message}
        onClose={() => {
          setNotification({ ...notification, show: false });
          if (notification.type === "success") onClose();
        }}
      />
    </>
  );
}
