"use client";

import { useState } from "react";
import { MultiStepModal } from "@/components/shared/modals/MultiStepModal";
import { FormInput } from "@/components/shared/modals/FormInput";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { useApiMutation } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import { usePharmacyStore } from "@/store/usePharmaciesStore";

export default function RegistrarGarantiaModal({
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
    autoClose: boolean;
  }>({
    show: false,
    type: "success",
    title: "",
    message: "",
    autoClose: true,
  });

  const [formData, setFormData] = useState({
    nombre: "",
    monto: "",
  });

  // URL vacía para definirla dinámicamente en el mutate
  const { mutate, isPending } = useApiMutation("post", "");

  const handleContinue = () => {
    // 1. Verificación de seguridad
    if (!selectedPharmacy?.id) {
      setNotification({
        show: true,
        type: "error",
        title: "Error de selección",
        message: "Por favor, seleccione una farmacia antes de registrar.",
        autoClose: false,
      });
      return;
    }

    if (!formData.nombre || !formData.monto) {
      setNotification({
        show: true,
        type: "error",
        title: "Campos incompletos",
        message: "Por favor rellena los campos obligatorios (*).",
        autoClose: true,
      });
      return;
    }

    const date = new Date();
    const periodo = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
    const cleanId = selectedPharmacy.id.split(":")[1] || selectedPharmacy.id;
    const id_doc = `${cleanId}_${periodo}`;

    mutate(
      {
        url: `/admin/reportes/${id_doc}/movimientos`,
        body: {
          tipo_cuenta: "Activo",
          categoria: "Garantías",
          concepto: formData.nombre.toUpperCase(),
          monto: parseFloat(formData.monto),
          estado: "Pagado",
        },
      },
      {
        onSuccess: () => {
          // Invalidamos la query del reporte para que la tabla se actualice
          queryClient.invalidateQueries({ queryKey: ["accountant"] });

          setNotification({
            show: true,
            type: "success",
            title: "¡Registro Exitoso!",
            message: "La garantía ha sido registrada correctamente.",
            autoClose: true,
          });
          setFormData({ nombre: "", monto: "" });
        },
        onError: (err: any) => {
          console.error("Error al registrar garantía:", err.config?.url);
          setNotification({
            show: true,
            type: "error",
            title: "Error de Servidor",
            message:
              err.response?.data?.message ||
              "No se pudo registrar la garantía.",
            autoClose: false,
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
        title="Agregar Garantía"
        currentStep={1}
        totalSteps={1}
        onBack={onClose}
        onContinue={handleContinue}
        continueLabel="Registrar"
        isSubmitting={isPending}
      >
        <div className="space-y-6 animate-in fade-in duration-500">
          {/* Info de la farmacia actual */}
          <div className="bg-blue-50 p-3 rounded-xl border border-blue-100">
            <p className="text-[10px] text-blue-500 font-bold uppercase">
              Registrando en:
            </p>
            <p className="text-sm font-semibold text-gray-700">
              {selectedPharmacy?.name || "Seleccione farmacia"}
            </p>
          </div>

          <div className="flex flex-col gap-5 max-w-md">
            <FormInput
              label="Nombre de la Garantía: *"
              placeholder="Ej: Depósito de Local"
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
          setNotification({ ...notification, show: false });
          if (notification.type === "success") onClose();
        }}
      />
    </>
  );
}
