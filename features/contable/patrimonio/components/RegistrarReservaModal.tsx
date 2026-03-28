"use client";

import { useState } from "react";
import { MultiStepModal } from "@/components/shared/modals/MultiStepModal";
import { FormInput } from "@/components/shared/modals/FormInput";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { useApiMutation } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import { useNegocioStore } from "@/store/useNegocioStore";

interface RegistrarReservaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function RegistrarReservaModal({
  isOpen,
  onClose,
}: RegistrarReservaModalProps) {
  const queryClient = useQueryClient();
  const selectedNegocio = useNegocioStore((s) => s.selectedNegocio);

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

  const { mutate, isPending } = useApiMutation("post", "");

  const handleFinish = () => {
    if (!selectedNegocio?.id || !formData.nombre || !formData.monto) {
      setNotification({
        show: true,
        type: "error",
        title: "Campos incompletos",
        message: "Por favor rellene todos los campos obligatorios.",
      });
      return;
    }

    const date = new Date();
    const periodo = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
    const cleanId = selectedNegocio.id.split(":")[1] || selectedNegocio.id;
    const id_doc = `${cleanId}_${periodo}`;

    mutate(
      {
        url: `/admin/reportes/${id_doc}/movimientos`,
        body: {
          tipo_cuenta: "Patrimonio",
          categoria: "Reserva Legal",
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
            message: "La reserva legal ha sido guardada correctamente.",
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
        title="Agregar Reserva Legal"
        currentStep={1}
        totalSteps={1}
        onContinue={handleFinish}
        continueLabel="Registrar"
        isSubmitting={isPending}
      >
        <div className="space-y-6">
          <div className="bg-blue-50 p-3 rounded-xl border border-blue-100">
            <p className="text-[10px] text-blue-500 font-bold uppercase tracking-widest">
              Negocio Actual:
            </p>
            <p className="text-sm font-semibold text-gray-700">
              {selectedNegocio?.name}
            </p>
          </div>

          <div className="flex flex-col gap-4">
            <FormInput
              label="Nombre / Concepto: *"
              placeholder="Ej: Reserva Legal 2026"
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
