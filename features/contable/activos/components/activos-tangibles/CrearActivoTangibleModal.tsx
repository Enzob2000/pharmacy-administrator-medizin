"use client";

import { useState } from "react";
import { MultiStepModal } from "@/components/shared/modals/MultiStepModal";
import { FormInput } from "@/components/shared/modals/FormInput";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { useApiMutation } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import { usePharmacyStore } from "@/store/usePharmaciesStore";

export default function RegistrarActivoTangibleModal({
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
    costo: "",
  });

  const { mutate, isPending } = useApiMutation("post", "");

  const handleContinue = () => {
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

    if (!formData.nombre || !formData.costo) {
      setNotification({
        show: true,
        type: "error",
        title: "Campos incompletos",
        message: "Por favor rellena todos los campos.",
        autoClose: true,
      });
      return;
    }

    // Construcción del id_doc (Patrón: ID_YYYY_MM)
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const id_doc = `${selectedPharmacy.id}_${year}_${month}`;

    const payload = {
      nombre: formData.nombre.toUpperCase(),
      costo: parseFloat(formData.costo),
    };

    mutate(
      {
        url: `/admin/reportes/${id_doc}/activos/tangible`,
        body: payload,
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["reporte-mensual"] });
          setNotification({
            show: true,
            type: "success",
            title: "¡Registro Exitoso!",
            message: "El activo tangible ha sido guardado.",
            autoClose: true,
          });
          setFormData({ nombre: "", costo: "" });
        },
        onError: (err: any) => {
          setNotification({
            show: true,
            type: "error",
            title: "Error de Servidor",
            message:
              err.response?.data?.message || "No se pudo registrar el activo.",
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
        title="Registrar Activo Tangible"
        currentStep={1}
        totalSteps={1}
        onBack={onClose}
        onContinue={handleContinue}
        continueLabel="Registrar"
        isSubmitting={isPending}
      >
        <div className="space-y-6 animate-in fade-in duration-500">
          <div className="bg-blue-50 p-3 rounded-xl border border-blue-100">
            <p className="text-[10px] text-blue-500 font-bold uppercase">
              Registrando en:
            </p>
            <p className="text-sm font-semibold text-gray-700">
              {selectedPharmacy?.name || "Seleccione farmacia"}
            </p>
          </div>

          <div className="flex flex-col gap-5">
            <FormInput
              label="Nombre del Activo:"
              placeholder="Ej: Mobiliario de oficina"
              value={formData.nombre}
              onChange={(v) => setFormData({ ...formData, nombre: v })}
            />
            <FormInput
              label="Costo ($):"
              placeholder="0.00"
              type="number"
              value={formData.costo}
              onChange={(v) => setFormData({ ...formData, costo: v })}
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
