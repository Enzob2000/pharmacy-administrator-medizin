"use client";

import { useState } from "react";
import { MultiStepModal } from "@/components/shared/modals/MultiStepModal";
import { FormInput, FormSelect } from "@/components/shared/modals/FormInput";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { useApiMutation } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import { usePharmacyStore } from "@/store/usePharmaciesStore";

const TIPOS = [
  { value: "provision-utilidad", label: "Utilidades" },
  { value: "provision-vacaciones", label: "Vacaciones" },
  { value: "provision-indemnizacion", label: "Indemnización" },
];

export default function RegistrarProvisionModal({
  isOpen,
  onClose,
  defaultTipo = "provision-utilidad",
}: {
  isOpen: boolean;
  onClose: () => void;
  defaultTipo?: string;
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
    monto: "",
    tipo: defaultTipo,
  });

  // Sincronizar con el tab activo al abrir
  useState(() => {
    setFormData((prev) => ({ ...prev, tipo: defaultTipo }));
  });

  const { mutate, isPending } = useApiMutation("post", "" as any);

  const handleContinue = () => {
    if (!selectedPharmacy?.id) return alert("Seleccione farmacia");
    if (!formData.nombre || !formData.monto) return alert("Rellene campos");

    const date = new Date();
    const periodo = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
    const cleanId = selectedPharmacy.id.split(":")[1] || selectedPharmacy.id;
    const id_doc = `${cleanId}_${periodo}`;

    mutate(
      {
        url: `/admin/reportes/${id_doc}/movimientos`,
        body: {
          tipo_cuenta: "Pasivo",
          categoria: "Provisiones",
          concepto: formData.nombre.toUpperCase(),
          monto: parseFloat(formData.monto),
          estado: "Pendiente",
          detalles_factura: {
            rif: "N/A",
            numero_factura: `PROV-${Date.now()}`,
            fecha_factura: new Date().toISOString(),
            fecha_vencimiento: new Date().toISOString(),
            monto_exento: 0,
            base_imponible: parseFloat(formData.monto),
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
            message: "La provisión ha sido guardada correctamente.",
          });
          setFormData({ nombre: "", monto: "", tipo: "provision-utilidad" });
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
        title="Nueva Provisión"
        currentStep={1}
        totalSteps={1}
        onContinue={handleContinue}
        continueLabel="Registrar"
        isSubmitting={isPending}
      >
        <div className="space-y-6">
          <div className="flex flex-col gap-5">
            <FormSelect
              label="Tipo de Provisión: *"
              options={TIPOS}
              value={formData.tipo}
              onChange={(v) => setFormData({ ...formData, tipo: v })}
            />
            <FormInput
              label="Nombre del Beneficiario: *"
              placeholder="Ej: MARÍA GONZÁLEZ"
              value={formData.nombre}
              onChange={(v) => setFormData({ ...formData, nombre: v })}
            />
            <FormInput
              label="Monto a Provisionar ($): *"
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
