"use client";

import { useState } from "react";
import { MultiStepModal } from "@/components/shared/modals/MultiStepModal";
import { FormInput } from "@/components/shared/modals/FormInput";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { useApiMutation } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import { usePharmacyStore } from "@/store/usePharmaciesStore";

export default function RegistrarActivoDepreciableModal({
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
    vidaUtil: "",
  });

  const { mutate, isPending } = useApiMutation("post", "");

  const handleContinue = () => {
    // 1. Validación de Farmacia seleccionada
    if (!selectedPharmacy?.id) {
      console.error("Error: No hay farmacia seleccionada");
      return;
    }

    if (!formData.nombre || !formData.costo || !formData.vidaUtil) {
      alert("Por favor rellena todos los campos");
      return;
    }

    const date = new Date();
    const periodo = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
    const cleanId = selectedPharmacy.id.includes(":")
      ? selectedPharmacy.id.split(":")[1]
      : selectedPharmacy.id;

    const id_doc = `${cleanId}_${periodo}`;

    const payload = {
      tipo_cuenta: "Activo",
      categoria: "Activos Fijos - Depreciables",
      concepto: formData.nombre.toUpperCase(),
      monto: parseFloat(formData.costo),
      estado: "Pagado",
      saldo_pendiente: parseFloat(formData.vidaUtil),
      // detalles_factura: {
      //   monto_exento: parseInt(formData.vidaUtil),
      // },
    };

    // console.log("Generando id_doc:", id_doc);
    // console.log("Enviando Payload:", payload);

    mutate(
      {
        url: `/admin/reportes/${id_doc}/movimientos`,
        body: payload,
      },
      {
        onSuccess: () => {
          console.log("Petición exitosa");
          queryClient.invalidateQueries({ queryKey: ["accountant"] });
          setNotification({
            show: true,
            type: "success",
            title: "¡Registro Exitoso!",
            message: "El activo depreciable ha sido guardado correctamente.",
            autoClose: true,
          });
          setFormData({ nombre: "", costo: "", vidaUtil: "" });
        },
        onError: (err: any) => {
          console.error("Error en la petición:", err);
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
        title="Agregar Activo Depreciable"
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
            <p className="text-sm font-semibold">{selectedPharmacy?.name}</p>
          </div>

          <div className="flex flex-col gap-5">
            <FormInput
              label="Nombre del Activo:"
              placeholder="Ej: Vehículo de reparto"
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
            <FormInput
              label="Vida Útil (Años):"
              placeholder="Cantidad de años"
              type="number"
              value={formData.vidaUtil}
              onChange={(v) => setFormData({ ...formData, vidaUtil: v })}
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
