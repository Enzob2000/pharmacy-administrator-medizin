"use client";

import { useState } from "react";
import { MultiStepModal } from "@/components/shared/modals/MultiStepModal";
import { FormInput } from "@/components/shared/modals/FormInput";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { useApiMutation } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import { usePharmacyStore } from "@/store/usePharmaciesStore";

export default function CraerActivoIntangibleModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();

  // Obtenemos la farmacia seleccionada del store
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
    nombreActivo: "",
    costo: "",
  });

  // El endpoint ahora se construye dinámicamente en el handleContinue o usamos una función
  const { mutate, isPending } = useApiMutation("post", "");

  const handleContinue = () => {
    const missingFields = [];

    // --- VALIDACIONES AL ESTILO "FARMACIA" ---
    if (!formData.nombreActivo.trim()) missingFields.push("Nombre del activo");
    if (!formData.costo || parseFloat(formData.costo) <= 0)
      missingFields.push("Costo válido");

    // Verificamos que tengamos una farmacia seleccionada
    if (!selectedPharmacy?.id) {
      setNotification({
        show: true,
        type: "error",
        title: "Error de selección",
        message: "No se ha detectado una farmacia seleccionada.",
        autoClose: false,
      });
      return;
    }

    if (missingFields.length > 0) {
      setNotification({
        show: true,
        type: "error",
        title: "Datos incompletos",
        message: `Faltan los siguientes campos: ${missingFields.join(", ")}.`,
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
          categoria: "Activos Fijos - Intangibles",
          concepto: formData.nombreActivo.toUpperCase(),
          monto: parseFloat(formData.costo),
          estado: "Pagado",
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: ["accountant"],
          });
          setNotification({
            show: true,
            type: "success",
            title: "¡Registro Exitoso!",
            message: "El activo intangible ha sido guardado correctamente.",
            autoClose: true,
          });

          // Limpiamos el formulario
          setFormData({ nombreActivo: "", costo: "" });

          // El cierre del modal lo maneja el NotificationDialog al ser success
        },
        onError: (err: any) => {
          const serverMsg =
            err.response?.data?.message ||
            err.response?.data?.error ||
            "No se pudo registrar el activo.";

          setNotification({
            show: true,
            type: "error",
            title: "Error de Servidor",
            message: serverMsg,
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
        title="Activos Intangibles"
        currentStep={1}
        totalSteps={1}
        onBack={onClose}
        onContinue={handleContinue}
        continueLabel="Registrar"
        isSubmitting={isPending}
      >
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
          <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100 mb-4">
            <p className="text-xs font-bold text-blue-600 uppercase tracking-wider">
              Farmacia Actual
            </p>
            <p className="text-sm font-medium text-gray-700">
              {selectedPharmacy?.name || "No seleccionada"}
            </p>
          </div>

          <div className="flex flex-col gap-5">
            <FormInput
              label="Ingrese nombre del activo:"
              placeholder="Ej: Software de Gestión"
              value={formData.nombreActivo}
              onChange={(v) => setFormData({ ...formData, nombreActivo: v })}
            />
            <FormInput
              label="Costo del activo ($):"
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
          // Si fue éxito, cerramos el modal principal
          if (notification.type === "success") onClose();
        }}
      />
    </>
  );
}
