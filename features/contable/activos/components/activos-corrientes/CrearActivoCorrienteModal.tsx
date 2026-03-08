"use client";

import { useState } from "react";
import { MultiStepModal } from "@/components/shared/modals/MultiStepModal";
import { FormInput, FormSelect } from "@/components/shared/modals/FormInput";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { useApiMutation } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import { usePharmacyStore } from "@/store/usePharmaciesStore";

const TIPOS_ACTIVOS = [
  { value: "isrl", label: "ISRL" },
  { value: "iva-debito", label: "IVA DÉBITO" },
  { value: "iva-credito", label: "IVA CRÉDITO" },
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
    tipo: "",
    nombre: "",
    monto: "",
  });

  const { mutate, isPending } = useApiMutation("post", "");

  const handleContinue = () => {
    if (!selectedPharmacy?.id) return;
    if (!formData.tipo || !formData.monto || !formData.nombre) {
      alert("Por favor rellena todos los campos");
      return;
    }

    const date = new Date();
    const id_doc = `${selectedPharmacy.id}_${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;

    // Estructura de payload varía según si es ISRL o IVA
    const payload =
      formData.tipo === "isrl"
        ? {
            nombre: formData.nombre.toUpperCase(),
            monto: parseFloat(formData.monto),
          }
        : {
            base_imponible: parseFloat(formData.nombre),
            iva_a_declarar: parseFloat(formData.monto),
          };

    mutate(
      {
        url: `/admin/reportes/${id_doc}/activos/${formData.tipo}`,
        body: payload,
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["reporte-mensual"] });
          setNotification({
            show: true,
            type: "success",
            title: "¡Registro Exitoso!",
            message: "El activo corriente ha sido registrado.",
            autoClose: true,
          });
          setFormData({ tipo: "", nombre: "", monto: "" });
        },
        onError: (err: any) => {
          setNotification({
            show: true,
            type: "error",
            title: "Error de Servidor",
            message: err.response?.data?.message || "No se pudo registrar.",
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
        title="Agregar Impuesto / Activo Corriente"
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
              Farmacia:
            </p>
            <p className="text-sm font-semibold">{selectedPharmacy?.name}</p>
          </div>

          <div className="flex flex-col gap-5 max-w-md">
            <FormSelect
              label="Seleccione Tipo:"
              options={TIPOS_ACTIVOS}
              value={formData.tipo}
              onChange={(v: string) => setFormData({ ...formData, tipo: v })}
            />
            <FormInput
              label={
                formData.tipo === "isrl"
                  ? "Nombre (Ej: ISLR RETENIDO):"
                  : "Base Imponible ($):"
              }
              placeholder="Escriba aquí..."
              type={formData.tipo === "isrl" ? "text" : "number"}
              value={formData.nombre}
              onChange={(v: string) => setFormData({ ...formData, nombre: v })}
            />
            <FormInput
              label={
                formData.tipo === "isrl" ? "Monto ($):" : "IVA a declarar ($):"
              }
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
