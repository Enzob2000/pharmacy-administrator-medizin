"use client";

import { useState } from "react";
import { MultiStepModal } from "@/components/shared/modals/MultiStepModal";
import { FormInput, FormSelect } from "@/components/shared/modals/FormInput";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { useApiMutation } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import { usePharmacyStore } from "@/store/usePharmaciesStore";

const TIPOS = [
  { value: "sueldo", label: "Sueldo" },
  { value: "liquidacion", label: "Liquidación" },
];

export default function RegistrarSueldoModal({
  isOpen,
  onClose,
  defaultTipo = "sueldo",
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

  useState(() => {
    if (isOpen) {
      setFormData((prev) => ({ ...prev, tipo: defaultTipo }));
    }
  });

  // Efecto para sincronizar el tipo si cambia el tab mientras el modal está cerrado o al abrirlo
  useState(() => {
    setFormData((prev) => ({ ...prev, tipo: defaultTipo }));
  });

  // Usamos una mutación genérica, la URL se define en el handleContinue
  const { mutate, isPending } = useApiMutation("post", "" as any);

  const handleContinue = () => {
    if (!selectedPharmacy?.id) {
      alert("Por favor seleccione una farmacia primero");
      return;
    }

    if (!formData.nombre || !formData.monto || !formData.tipo) {
      alert("Por favor rellena todos los campos");
      return;
    }

    // 1. Construir ID del documento (ID_YYYY_MM)
    const date = new Date();
    const periodo = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
    const cleanId = selectedPharmacy.id.split(":")[1] || selectedPharmacy.id;
    const id_doc = `${cleanId}_${periodo}`;

    mutate(
      {
        url: `/admin/reportes/${id_doc}/movimientos`,
        body: {
          tipo_cuenta: "Pasivo",
          categoria: "Sueldos",
          concepto: formData.nombre.toUpperCase(),
          monto: parseFloat(formData.monto),
          estado: "Pendiente",
          detalles_factura: {
            rif: "N/A",
            numero_factura: `SLD-${Date.now()}`,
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
            message: `El registro de ${formData.tipo} ha sido guardado correctamente.`,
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
        title="Registrar Nómina"
        currentStep={1}
        totalSteps={1}
        onContinue={handleContinue}
        continueLabel="Registrar"
        isSubmitting={isPending}
      >
        <div className="space-y-6 animate-in fade-in duration-500">
          {/* Badge de Farmacia para seguridad visual */}
          <div className="bg-blue-50 p-3 rounded-xl border border-blue-100">
            <p className="text-[10px] text-blue-500 font-black uppercase tracking-widest">
              Farmacia Actual:
            </p>
            <p className="text-sm font-bold text-gray-700">
              {selectedPharmacy?.name}
            </p>
          </div>

          <div className="flex flex-col gap-5">
            <FormSelect
              label="Tipo de Pago: *"
              options={TIPOS}
              value={formData.tipo}
              onChange={(v) => setFormData({ ...formData, tipo: v })}
            />
            <FormInput
              label="Nombre del Beneficiario: *"
              placeholder="Ej: JESUS MANUEL"
              value={formData.nombre}
              onChange={(v) => setFormData({ ...formData, nombre: v })}
            />
            <FormInput
              label="Monto Total ($): *"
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
