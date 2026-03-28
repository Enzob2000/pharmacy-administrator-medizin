"use client";

import { useState } from "react";
import { MultiStepModal } from "@/components/shared/modals/MultiStepModal";
import { FormInput, FormSelect } from "@/components/shared/modals/FormInput";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { useApiMutation } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import { NegocioIndicator } from "@/components/shared/indicators/SelectorIndicator";
import { useNegocioStore } from "@/store/useNegocioStore";
import { FormatUtils } from "@/lib/utils/format-utils";
import { ulid } from "ulid";

const TIPOS_GASTOS = [
  { value: "sueldo", label: "Sueldo" },
  { value: "vacaciones", label: "Vacaciones" },
];

export default function RegistrarGastoAdministrativoModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const selectedNegocio = useNegocioStore((s) => s.selectedNegocio);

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
    tipo: "sueldo",
  });

  // Usamos una mutación genérica, la URL se define al ejecutar 'mutate'
  const { mutate, isPending } = useApiMutation("post", "" as any);

  const handleContinue = () => {
    if (!selectedNegocio?.id) {
      setNotification({
        show: true,
        type: "error",
        title: "Farmacia no seleccionada",
        message: "Por favor seleccione una farmacia para continuar.",
      });
      return;
    }

    if (!formData.nombre || !formData.tipo) {
      setNotification({
        show: true,
        type: "error",
        title: "Campos incompletos",
        message: "Por favor rellena el nombre y tipo de gasto.",
      });
      return;
    }

    if (!FormatUtils.validateAmount(formData.monto, true)) {
      setNotification({
        show: true,
        type: "error",
        title: "Monto inválido",
        message: "El monto debe ser mayor o igual a 1.",
      });
      return;
    }

    // 1. Construir ID Documento (Farmacia_YYYY_MM)
    const date = new Date();
    const periodo = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
    const cleanId = selectedNegocio.id.split(":")[1] || selectedNegocio.id;
    const id_doc = `${cleanId}_${periodo}`;

    const endpoint = `/admin/reportes/${id_doc}/movimientos`;

    const payload = {
      tipo_cuenta: "Gasto",
      categoria: formData.tipo === "sueldo" ? "Sueldos" : "Vacaciones",
      concepto: formData.nombre.toUpperCase(),
      monto: parseFloat(formData.monto),
      estado: "Pagado", // Consideramos los gastos registrados como ya pagados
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
            message: `Gasto de ${formData.tipo} agregado correctamente.`,
          });
          setFormData({ nombre: "", monto: "", tipo: "sueldo" });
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
        title="Agregar Gasto Administrativo"
        currentStep={1}
        totalSteps={1}
        onBack={onClose}
        onContinue={handleContinue}
        continueLabel="Registrar"
        isSubmitting={isPending}
      >
        <div className="space-y-6">
          <NegocioIndicator name={selectedNegocio?.name} />

          <div className="flex flex-col gap-5">
            <FormSelect
              label="Tipo de Gasto: *"
              options={TIPOS_GASTOS}
              value={formData.tipo}
              onChange={(v) => setFormData({ ...formData, tipo: v })}
            />
            <FormInput
              label="Nombre del Beneficiario: *"
              placeholder="Ej: Juan Pérez"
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
