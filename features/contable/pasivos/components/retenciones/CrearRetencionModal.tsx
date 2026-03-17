"use client";

import { useState } from "react";
import { MultiStepModal } from "@/components/shared/modals/MultiStepModal";
import { FormInput, FormSelect } from "@/components/shared/modals/FormInput";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { useApiMutation } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import { usePharmacyStore } from "@/store/usePharmaciesStore";

const TIPOS = [
  { value: "retencion-ivss", label: "IVSS" },
  { value: "retencion-faov", label: "FAOV" },
  { value: "retencion-inces", label: "INCES" },
  { value: "retencion-caja-ahorro", label: "CAJA DE AHORRO" },
];

export default function RegistrarRetencionModal({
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
    nombre: "",
    tipo: "retencion-ivss",
    customTipo: "",
    monto: "",
  });

  const { mutate, isPending } = useApiMutation("post", "" as any);

  const handleContinue = () => {
    if (!selectedPharmacy?.id) return alert("Seleccione farmacia");
    if (!formData.nombre) return alert("Ingrese el nombre de la retención");
    if (!formData.monto) return alert("Ingrese el monto");

    const date = new Date();
    const periodo = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
    const cleanId = selectedPharmacy.id.split(":")[1] || selectedPharmacy.id;
    const id_doc = `${cleanId}_${periodo}`;

    // Determinamos el tipo: si es "Otro", usamos customTipo
    const tipoFinal =
      formData.tipo === "otro" ? formData.customTipo : formData.tipo;

    if (!tipoFinal) return alert("Especifique el tipo de retención");

    mutate(
      {
        url: `/admin/reportes/${id_doc}/movimientos`,
        body: {
          tipo_cuenta: "Pasivo",
          categoria: "Retenciones",
          concepto: formData.nombre.toUpperCase(),
          monto: parseFloat(formData.monto),
          estado: "Pendiente",
          detalles_factura: {
            rif: "N/A",
            numero_factura: `RET-${Date.now()}`,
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
            message: "La retención ha sido guardada correctamente.",
          });
          setFormData({
            nombre: "",
            tipo: "retencion-ivss",
            customTipo: "",
            monto: "",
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

  const tipoOptions = [
    ...TIPOS,
    { value: "otro", label: "Otro (Especificar)" },
  ];

  return (
    <>
      <MultiStepModal
        isOpen={isOpen}
        onClose={onClose}
        title="Nueva Retención"
        currentStep={1}
        totalSteps={1}
        onContinue={handleContinue}
        continueLabel="Registrar"
        isSubmitting={isPending}
      >
        <div className="space-y-6">
          <div className="flex flex-col gap-5">
            <FormInput
              label="Descripción / Nombre: *"
              placeholder="Ej: Retención ISLR"
              value={formData.nombre}
              onChange={(v) => setFormData({ ...formData, nombre: v })}
            />
            <FormSelect
              label="Institución / Tipo: *"
              options={tipoOptions}
              value={formData.tipo}
              onChange={(v) => setFormData({ ...formData, tipo: v })}
            />
            {formData.tipo === "otro" && (
              <FormInput
                label="Especifique Tipo: *"
                placeholder="Ej: RETENCION-ESPECIAL"
                value={formData.customTipo}
                onChange={(v) => setFormData({ ...formData, customTipo: v })}
              />
            )}
            <FormInput
              label="Monto Retenido ($): *"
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
