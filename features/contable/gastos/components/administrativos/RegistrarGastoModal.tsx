"use client";

import { useState } from "react";
import { MultiStepModal } from "@/components/shared/modals/MultiStepModal";
import { FormInput, FormSelect } from "@/components/shared/modals/FormInput";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { useApiMutation } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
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
    tipo: "sueldo",
  });

  // Usamos una mutación genérica, la URL se define al ejecutar 'mutate'
  const { mutate, isPending } = useApiMutation("post", "" as any);

  const handleContinue = () => {
    if (!selectedPharmacy?.id) {
      alert("Por favor seleccione una farmacia");
      return;
    }

    if (!formData.nombre || !formData.monto || !formData.tipo) {
      alert("Por favor rellena todos los campos");
      return;
    }

    // 1. Construir ID Documento (Farmacia_YYYY_MM)
    const date = new Date();
    const periodo = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
    const id_doc = `${selectedPharmacy.id}_${periodo}`;

    // 2. Definir endpoint según el tipo seleccionado
    const endpoint = `/admin/reportes/${id_doc}/gastos/${formData.tipo}`;

    const payload = {
      nombre: formData.nombre.toUpperCase(),
      monto: parseFloat(formData.monto),
      // Si tu backend requiere el ID o created_at aunque no esté en el doc, los dejas,
      // si no, los quitas para cumplir estrictamente con tu descripción.
      id: ulid(),
    };

    mutate(
      {
        url: endpoint,
        body: payload,
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["reporte-mensual"] });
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
