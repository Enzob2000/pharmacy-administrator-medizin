"use client";

import { useState } from "react";
import { MultiStepModal } from "@/components/shared/modals/MultiStepModal";
import { FormInput, FormSelect } from "@/components/shared/modals/FormInput";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { useApiMutation } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import { usePharmacyStore } from "@/store/usePharmaciesStore";

// Solo opciones de ISRL según lo solicitado
const TIPOS_ISRL = [
  { value: "islr-retenido", label: "ISLR RETENIDO" },
  { value: "islr-anticipo", label: "ISLR ANTICIPO" },
];

export default function RegistrarActivoCorrienteModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  const [notification, setNotification] = useState({
    show: false,
    type: "success" as "success" | "error",
    title: "",
    message: "",
  });

  const [formData, setFormData] = useState({
    tipo: "isrl-retenido",
    monto: "",
  });

  const { mutate, isPending } = useApiMutation("post", "");

  const handleContinue = () => {
    if (!selectedPharmacy?.id || !formData.monto) {
      alert("Por favor ingrese el monto");
      return;
    }

    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const periodoActual = `${year}_${month}`;

    const cleanId = selectedPharmacy?.id?.split(":")[1] || selectedPharmacy?.id;
    const id_doc = cleanId ? `${cleanId}_${periodoActual}` : null;

    if (!id_doc) return;

    // Determinamos el endpoint basado en el tipo
    const endpointSuffix =
      formData.tipo === "islr-retenido" ? "isrl_retenido" : "isrl_anticipo";

    const payload = {
      nombre:
        formData.tipo === "islr-retenido" ? "ISRL RETENIDO" : "ANTICIPO ISRL",
      monto: parseFloat(formData.monto),
    };

    mutate(
      {
        url: `/admin/reportes/${id_doc}/activos/${endpointSuffix}`,
        body: payload,
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["reporte-mensual"] });
          setNotification({
            show: true,
            type: "success",
            title: "¡Registro Exitoso!",
            message: `Se ha registrado el ${payload.nombre} correctamente.`,
          });
          setFormData({ tipo: "isrl-retenido", monto: "" });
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
        title="Registrar Impuesto ISRL"
        currentStep={1}
        totalSteps={1}
        onContinue={handleContinue}
        continueLabel="Registrar Monto"
        isSubmitting={isPending}
      >
        <div className="space-y-6">
          <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 flex justify-between items-center">
            <div>
              <p className="text-[10px] text-blue-500 font-bold uppercase tracking-tighter">
                Farmacia Seleccionada
              </p>
              <p className="text-sm font-bold text-blue-900">
                {selectedPharmacy?.name}
              </p>
            </div>
            <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
              $
            </div>
          </div>

          <div className="space-y-5">
            <FormSelect
              label="Tipo de Impuesto ISRL:"
              options={TIPOS_ISRL}
              value={formData.tipo}
              onChange={(v: string) => setFormData({ ...formData, tipo: v })}
            />

            <FormInput
              label="Monto del Impuesto ($):"
              placeholder="0.00"
              type="number"
              value={formData.monto}
              onChange={(v: string) => setFormData({ ...formData, monto: v })}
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
