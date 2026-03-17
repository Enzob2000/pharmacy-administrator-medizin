"use client";

import { useState } from "react";
import { MultiStepModal } from "@/components/shared/modals/MultiStepModal";
import { FormInput } from "@/components/shared/modals/FormInput";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { useApiMutation } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import { usePharmacyStore } from "@/store/usePharmaciesStore";

interface RegistrarPatrimonioModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function RegistrarPatrimonioModal({
  isOpen,
  onClose,
}: RegistrarPatrimonioModalProps) {
  const queryClient = useQueryClient();
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  const [formData, setFormData] = useState({
    nombre: "",
    monto: "",
  });

  const [notification, setNotification] = useState({
    show: false,
    type: "success" as "success" | "error",
    title: "",
    message: "",
  });

  // URL base vacía para definirla en el mutate
  const { mutate, isPending } = useApiMutation("post", "");

  const handleFinish = () => {
    if (!selectedPharmacy?.id || !formData.nombre || !formData.monto) {
      setNotification({
        show: true,
        type: "error",
        title: "Campos incompletos",
        message: "Por favor rellene todos los campos obligatorios.",
      });
      return;
    }

    // Generar ID_YYYY_MM
    const date = new Date();
    const periodo = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
    const cleanId = selectedPharmacy.id.split(":")[1] || selectedPharmacy.id;
    const id_doc = `${cleanId}_${periodo}`;

    mutate(
      {
        url: `/admin/reportes/${id_doc}/movimientos`,
        body: {
          tipo_cuenta: "Patrimonio",
          categoria: "Capital de Negocio",
          concepto: formData.nombre.toUpperCase(),
          monto: parseFloat(formData.monto),
          estado: "Pagado",
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["accountant"] });
          setNotification({
            show: true,
            type: "success",
            title: "¡Registro Exitoso!",
            message: "El capital ha sido guardado correctamente.",
          });
          setFormData({ nombre: "", monto: "" });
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
        title="Agregar Capital"
        currentStep={1}
        totalSteps={1}
        onContinue={handleFinish}
        continueLabel="Registrar"
        isSubmitting={isPending}
      >
        <div className="space-y-6">
          {/* Info Farmacia */}
          <div className="bg-blue-50 p-3 rounded-xl border border-blue-100">
            <p className="text-[10px] text-blue-500 font-bold uppercase">
              Farmacia Actual:
            </p>
            <p className="text-sm font-semibold text-gray-700">
              {selectedPharmacy?.name}
            </p>
          </div>

          <div className="flex flex-col gap-4">
            <FormInput
              label="Nombre / Concepto: *"
              placeholder="Ej: Inversión Inicial"
              value={formData.nombre}
              onChange={(v) => setFormData({ ...formData, nombre: v })}
            />
            <FormInput
              label="Monto ($): *"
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
          setNotification((prev) => ({ ...prev, show: false }));
          if (notification.type === "success") onClose();
        }}
      />
    </>
  );
}
