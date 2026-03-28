"use client";

import { useState } from "react";
import { MultiStepModal } from "@/components/shared/modals/MultiStepModal";
import { FormInput } from "@/components/shared/modals/FormInput";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { useApiMutation } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import { ulid } from "ulid";
import { useNegocioStore } from "@/store/useNegocioStore";
import { FormatUtils } from "@/lib/utils/format-utils";
import { NegocioIndicator } from "@/components/shared/indicators/SelectorIndicator";

export default function RegistrarGastosConstitucionModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();

  // Obtenemos la farmacia (puede ser null)
  const selectedNegocio = useNegocioStore((s) => s.selectedNegocio);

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
    if (!selectedNegocio?.id) {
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

    if (!FormatUtils.validateAmount(formData.costo, true)) {
      setNotification({
        show: true,
        type: "error",
        title: "Costo inválido",
        message: "El costo del activo debe ser mayor o igual a 1.",
        autoClose: true,
      });
      return;
    }

    // const cleanId = selectedNegocio.id.includes(":")
    //   ? selectedNegocio.id.split(":")[1]
    //   : selectedNegocio.id;

    const date = new Date();
    const periodo = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
    const cleanId = selectedNegocio.id.split(":")[1] || selectedNegocio.id;
    const id_doc = `${cleanId}_${periodo}`;

    mutate(
      {
        url: `/admin/reportes/${id_doc}/movimientos`,
        body: {
          tipo_cuenta: "Activo",
          categoria: "Gastos de Constitución",
          concepto: formData.nombreActivo.toUpperCase(),
          monto: parseFloat(formData.costo),
          estado: "Pagado",
          detalles_factura: {
            rif: "N/A",
            numero_factura: ulid(),
            fecha_factura: new Date().toISOString(),
            fecha_vencimiento: new Date().toISOString(),
            monto_exento: 0,
            base_imponible: 0,
            iva: 0,
            descuento: 0,
          },
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["accountant"] });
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
          <NegocioIndicator name={selectedNegocio?.name} />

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
