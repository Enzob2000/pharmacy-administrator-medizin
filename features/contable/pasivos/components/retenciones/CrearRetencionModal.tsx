"use client";

import { useState } from "react";
import { MultiStepModal } from "@/components/shared/modals/MultiStepModal";
import { FormInput, FormSelect } from "@/components/shared/modals/FormInput";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { useApiMutation } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import { usePharmacyStore } from "@/store/usePharmaciesStore";

const TIPOS = [
  { value: "retencion-ivss", label: "IVSS" },
  { value: "retencion-faov", label: "FAOV" },
  { value: "retencion-inces", label: "INCES" },
  { value: "retencion-caja-ahorro", label: "CAJA DE AHORRO" },
];

export default function RegistrarRetencionModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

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

  const [formData, setFormData] = useState({
    tipo: "retencion-ivss",
    monto: "",
  });

  const { mutate, isPending } = useApiMutation("post", "" as any);

  const handleContinue = () => {
    if (!selectedPharmacy?.id) return alert("Seleccione farmacia");
    if (!formData.monto) return alert("Ingrese el monto");

    const date = new Date();
    const periodo = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
    const id_doc = `${selectedPharmacy.id}_${periodo}`;

    // Construcción del endpoint dinámico
    const endpoint = `/admin/reportes/${id_doc}/pasivos/${formData.tipo}`;

    // Obtenemos el nombre legible para el payload basado en el selector
    const nombreLegible =
      TIPOS.find((t) => t.value === formData.tipo)?.label || "";

    mutate(
      {
        url: endpoint,
        body: {
          nombre: nombreLegible,
          monto: parseFloat(formData.monto),
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["reporte-mensual"] });
          setNotification({
            show: true,
            type: "success",
            title: "¡Registro Exitoso!",
            message: "La retención ha sido guardada correctamente.",
          });
          setFormData({ tipo: "retencion-ivss", monto: "" });
        },
        onError: (err: any) => {
          setNotification({
            show: true,
            type: "error",
            title: "Error de Servidor",
            message:
              err.response?.data?.message || "No se pudo realizar el registro.",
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
        title="Nueva Retención"
        currentStep={1}
        totalSteps={1}
        onContinue={handleContinue}
        continueLabel="Registrar"
        isSubmitting={isPending}
      >
        <div className="space-y-6">
          <div className="flex flex-col gap-5">
            <FormSelect
              label="Institución / Tipo: *"
              options={TIPOS}
              value={formData.tipo}
              onChange={(v) => setFormData({ ...formData, tipo: v })}
            />
            <FormInput
              label="Monto Retenido ($): *"
              placeholder="0.00"
              type="number"
              value={formData.monto}
              onChange={(v) => setFormData({ ...formData, monto: v })}
            />
          </div>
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
