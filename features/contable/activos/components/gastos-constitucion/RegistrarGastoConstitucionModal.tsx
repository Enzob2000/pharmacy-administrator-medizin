"use client";

import { useState } from "react";
import { MultiStepModal } from "@/components/shared/modals/MultiStepModal";
import { FormInput } from "@/components/shared/modals/FormInput";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { useApiMutation } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import { ulid } from "ulid";
import { usePharmacyStore } from "@/store/usePharmaciesStore";

export default function RegistrarGastosConstitucionModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();

  // Obtenemos la farmacia (puede ser null)
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  const [notification, setNotification] = useState<{
    show: boolean;
    type: "success" | "error";
    title: string;
    message: string;
    autoClose: boolean; // Añadido para consistencia
  }>({
    show: false,
    type: "success",
    title: "",
    message: "",
    autoClose: true,
  });

  const [formData, setFormData] = useState({
    nombreActivo: "",
    costo: "",
  });

  // Dejamos la URL vacía para definirla dinámicamente en el mutate
  const { mutate, isPending } = useApiMutation("post", "");

  const handleContinue = () => {
    // 1. Verificación de nulidad (Guard Clause)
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

    if (!formData.nombreActivo || !formData.costo) {
      setNotification({
        show: true,
        type: "error",
        title: "Campos incompletos",
        message: "Por favor rellena todos los campos.",
        autoClose: true,
      });
      return;
    }

    // const cleanId = selectedPharmacy.id.includes(":")
    //   ? selectedPharmacy.id.split(":")[1]
    //   : selectedPharmacy.id;

    // 2. Construcción dinámica de la URL (Justo antes de enviar)
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const id_doc = `${selectedPharmacy.id}_${year}_${month}`;

    const payload = {
      // id: ulid(),
      nombre: formData.nombreActivo.toUpperCase(),
      costo: parseFloat(formData.costo),
      // created_at: new Date().toISOString(),
    };

    mutate(
      {
        url: `/admin/reportes/${id_doc}/activos/gasto-constitucion`,
        body: payload,
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["gastos-constitucion"] });
          setNotification({
            show: true,
            type: "success",
            title: "¡Registro Exitoso!",
            message: "El gasto de constitución ha sido guardado.",
            autoClose: true,
          });
          setFormData({ nombreActivo: "", costo: "" });
        },
        onError: (err: any) => {
          console.error("Error al registrar:", err.config?.url);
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
        title="Gastos Constitución"
        currentStep={1}
        totalSteps={1}
        onBack={onClose}
        onContinue={handleContinue}
        continueLabel="Registrar"
        isSubmitting={isPending}
      >
        <div className="space-y-6 animate-in fade-in duration-500">
          {/* Badge informativo de farmacia para evitar errores */}
          <div className="bg-blue-50 p-3 rounded-xl border border-blue-100">
            <p className="text-[10px] text-blue-500 font-bold uppercase">
              Registrando en:
            </p>
            <p className="text-sm font-semibold">
              {selectedPharmacy?.name || "Seleccione farmacia"}
            </p>
          </div>

          <div className="flex flex-col gap-5">
            <FormInput
              label="Ingrese activo:"
              placeholder="Ej: Registro Mercantil"
              value={formData.nombreActivo}
              onChange={(v) => setFormData({ ...formData, nombreActivo: v })}
            />
            <FormInput
              label="Costo del activo:"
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
