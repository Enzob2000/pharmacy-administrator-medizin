"use client";

import { useState } from "react";
import { MultiStepModal } from "@/components/shared/modals/MultiStepModal";
import { FormInput } from "@/components/shared/modals/FormInput";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { useApiMutation } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import { usePharmacyStore } from "@/store/usePharmaciesStore";

interface RegistrarSimpleGastoModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  queryKey: string;
  apiEndpoint: string;
}

export default function RegistrarSimpleGastoModal({
  isOpen,
  onClose,
  title,
  queryKey,
  apiEndpoint,
}: RegistrarSimpleGastoModalProps) {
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
    nombre: "",
    monto: "",
  });

  const { mutate, isPending } = useApiMutation("post", "" as any);

  const handleContinue = () => {
    if (!selectedPharmacy?.id) {
      alert("Por favor seleccione una farmacia");
      return;
    }

    if (!formData.nombre || !formData.monto) {
      alert("Por favor rellena todos los campos");
      return;
    }

    const date = new Date();
    const periodo = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
    const cleanId = selectedPharmacy.id.split(":")[1] || selectedPharmacy.id;
    const id_doc = `${cleanId}_${periodo}`;

    // Construcción de la URL unificada
    const finalUrl = `/admin/reportes/${id_doc}/movimientos`;

    const payload = {
      tipo_cuenta: "Gasto",
      categoria: title, // Usamos el title como categoría (e.g., "Honorarios", "Servicios")
      concepto: formData.nombre.toUpperCase(),
      monto: parseFloat(formData.monto),
      estado: "Pagado",
    };

    mutate(
      {
        url: finalUrl,
        body: payload,
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["accountant"] });
          setNotification({
            show: true,
            type: "success",
            title: "¡Registro Exitoso!",
            message: `El gasto de ${title.toLowerCase()} ha sido guardado correctamente.`,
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
        title={`Registrar ${title}`}
        currentStep={1}
        totalSteps={1}
        onContinue={handleContinue}
        continueLabel="Registrar"
        isSubmitting={isPending}
      >
        <div className="space-y-6">
          <div className="bg-blue-50 p-3 rounded-xl border border-blue-100 text-xs">
            <span className="text-blue-500 font-bold uppercase">
              Farmacia:{" "}
            </span>
            <span className="font-semibold text-gray-700">
              {selectedPharmacy?.name}
            </span>
          </div>

          <div className="flex flex-col gap-5">
            <FormInput
              // Label dinámico según el title pasado por props
              label={`Nombre del ${title}: *`}
              placeholder={`Ej: Pago de ${title.toLowerCase()}`}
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
