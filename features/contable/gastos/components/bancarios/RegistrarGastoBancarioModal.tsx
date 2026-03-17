"use client";

import { useState } from "react";
import { MultiStepModal } from "@/components/shared/modals/MultiStepModal";
import { FormInput, FormSelect } from "@/components/shared/modals/FormInput";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { useApiMutation } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import { usePharmacyStore } from "@/store/usePharmaciesStore";

const TIPOS_BANCARIOS = [
  { value: "comision-bancaria", label: "Comisiones" },
  { value: "interes-bancario", label: "Intereses" },
];

export default function RegistrarGastoBancarioModal({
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
    nombreBanco: "",
    monto: "",
    tipo: "comision-bancaria",
  });

  const { mutate, isPending } = useApiMutation("post", "" as any);

  const handleContinue = () => {
    if (!selectedPharmacy?.id) {
      alert("Por favor seleccione una farmacia");
      return;
    }

    if (!formData.nombreBanco || !formData.monto || !formData.tipo) {
      alert("Por favor rellena todos los campos");
      return;
    }

    // 1. ID del documento (Farmacia_YYYY_MM)
    const date = new Date();
    const periodo = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
    const cleanId = selectedPharmacy.id.split(":")[1] || selectedPharmacy.id;
    const id_doc = `${cleanId}_${periodo}`;

    const endpoint = `/admin/reportes/${id_doc}/movimientos`;

    const payload = {
      tipo_cuenta: "Gasto",
      categoria:
        formData.tipo === "comision-bancaria"
          ? "Comisiones Bancarias"
          : "Intereses Bancarios",
      concepto: formData.nombreBanco.toUpperCase(),
      monto: parseFloat(formData.monto),
      estado: "Pagado",
    };

    mutate(
      {
        url: endpoint,
        body: payload,
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["accountant"] });
          setNotification({
            show: true,
            type: "success",
            title: "¡Registro Exitoso!",
            message: `Gasto de ${formData.tipo === "comision-bancaria" ? "comisión" : "interés"} agregado correctamente.`,
          });
          setFormData({
            nombreBanco: "",
            monto: "",
            tipo: "comision-bancaria",
          });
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
        title="Agregar Gasto Bancario"
        currentStep={1}
        totalSteps={1}
        onBack={onClose}
        onContinue={handleContinue}
        continueLabel="Registrar"
        isSubmitting={isPending}
      >
        <div className="space-y-6">
          <div className="bg-blue-50 p-3 rounded-xl border border-blue-100">
            <p className="text-[10px] text-blue-500 font-bold uppercase tracking-widest">
              Farmacia Actual:
            </p>
            <p className="text-sm font-semibold text-gray-700">
              {selectedPharmacy?.name}
            </p>
          </div>

          <div className="flex flex-col gap-5">
            <FormSelect
              label="Tipo de Movimiento: *"
              options={TIPOS_BANCARIOS}
              value={formData.tipo}
              onChange={(v) => setFormData({ ...formData, tipo: v })}
            />
            <FormInput
              label="Nombre del Banco: *"
              placeholder="Ej: Banesco, Banco de Venezuela..."
              value={formData.nombreBanco}
              onChange={(v) => setFormData({ ...formData, nombreBanco: v })}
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
