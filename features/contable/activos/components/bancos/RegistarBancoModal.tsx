"use client";

import { useState } from "react";
import { MultiStepModal } from "@/components/shared/modals/MultiStepModal";
import { FormInput } from "@/components/shared/modals/FormInput";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { useApiMutation } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import { usePharmacyStore } from "@/store/usePharmaciesStore";

export function RegistrarBancoModal({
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
    nombreEntidad: "",
    numeroCuenta: "",
    rif: "",
  });

  // Usamos una URL base vacía para construirla dinámicamente en el handleContinue
  const { mutate, isPending } = useApiMutation("post", "");

  const handleContinue = () => {
    // 1. Verificación de seguridad de Farmacia
    if (!selectedPharmacy?.id) {
      setNotification({
        show: true,
        type: "error",
        title: "Farmacia requerida",
        message:
          "Por favor, seleccione una farmacia antes de registrar el banco.",
      });
      return;
    }

    // 2. Validación de campos
    if (!formData.nombreEntidad || !formData.numeroCuenta || !formData.rif) {
      setNotification({
        show: true,
        type: "error",
        title: "Campos incompletos",
        message: "Por favor rellena todos los campos obligatorios (*).",
      });
      return;
    }

    // 3. Construcción dinámica del id_doc y URL
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const id_doc = `${selectedPharmacy.id}_${year}_${month}`;

    const payload = {
      entidad: formData.nombreEntidad.toUpperCase(),
      numero_cuenta: formData.numeroCuenta,
      rif: formData.rif.toUpperCase(),
    };

    mutate(
      {
        url: `/admin/reportes/${id_doc}/activos/banco`,
        body: payload,
      },
      {
        onSuccess: () => {
          // Invalidamos tanto la query de bancos como la del reporte general
          queryClient.invalidateQueries({ queryKey: ["bancos"] });
          queryClient.invalidateQueries({ queryKey: ["reporte-mensual"] });

          setNotification({
            show: true,
            type: "success",
            title: "¡Registro Exitoso!",
            message: `El banco ha sido registrado correctamente para ${selectedPharmacy.name}.`,
          });

          setFormData({ nombreEntidad: "", numeroCuenta: "", rif: "" });
        },
        onError: (err: any) => {
          setNotification({
            show: true,
            type: "error",
            title: "Error de Servidor",
            message:
              err.response?.data?.message || "No se pudo registrar el banco.",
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
        title="Registrar Banco"
        currentStep={1}
        totalSteps={1}
        onBack={onClose}
        onContinue={handleContinue}
        continueLabel="Registrar"
        isSubmitting={isPending}
      >
        <div className="space-y-6 animate-in fade-in duration-500">
          {/* Indicador de Farmacia Actual */}
          <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
            <p className="text-[10px] text-blue-500 font-black uppercase tracking-widest mb-1">
              Registrando para:
            </p>
            <p className="text-sm font-bold text-gray-700">
              {selectedPharmacy?.name || "⚠ Ninguna farmacia seleccionada"}
            </p>
          </div>

          <div className="flex flex-col gap-5">
            <FormInput
              label="Nombre de la Entidad *"
              placeholder="Ej: BANCO MERCANTIL"
              value={formData.nombreEntidad}
              onChange={(v) => setFormData({ ...formData, nombreEntidad: v })}
            />
            <FormInput
              label="Número de Cuenta *"
              placeholder="0105..."
              value={formData.numeroCuenta}
              onChange={(v) => setFormData({ ...formData, numeroCuenta: v })}
            />
            <FormInput
              label="RIF *"
              placeholder="J-12345678-0"
              value={formData.rif}
              onChange={(v) => setFormData({ ...formData, rif: v })}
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
