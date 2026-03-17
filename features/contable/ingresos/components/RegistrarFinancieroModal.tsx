"use client";

import { useState } from "react";
import { MultiStepModal } from "@/components/shared/modals/MultiStepModal";
import { FormInput } from "@/components/shared/modals/FormInput";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { useApiMutation } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import { usePharmacyStore } from "@/store/usePharmaciesStore";

interface RegistrarFinancieroModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: "ingreso" | "descuento";
}

export function RegistrarFinancieroModal({
  isOpen,
  onClose,
  type,
}: RegistrarFinancieroModalProps) {
  const queryClient = useQueryClient();
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  const isIngreso = type === "ingreso";
  const title = isIngreso ? "Registrar Otro Ingreso" : "Registrar Descuento";
  const endpointPart = isIngreso ? "otros-ingresos" : "descuentos";
  const successMessage = isIngreso
    ? "El ingreso ha sido añadido al reporte mensual."
    : "El descuento ha sido añadido al reporte mensual.";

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
    monto: "",
  });

  const { mutate, isPending } = useApiMutation("post", "");

  const handleRegister = () => {
    if (!selectedPharmacy?.id) return;

    if (!formData.nombre || !formData.monto) {
      alert("Por favor rellena todos los campos");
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
          tipo_cuenta: "Ingreso",
          categoria: isIngreso ? "Otros Ingresos" : "Descuentos",
          concepto: formData.nombre.toUpperCase(),
          monto: parseFloat(formData.monto),
          estado: "Pagado",
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["accountant"] });

          setNotification({
            show: true,
            type: "success",
            title: "¡Registro Exitoso!",
            message: successMessage,
            autoClose: true,
          });

          setFormData({ nombre: "", monto: "" });
        },
        onError: (err: any) => {
          setNotification({
            show: true,
            type: "error",
            title: "Error de Servidor",
            message:
              err.response?.data?.message || `No se pudo registrar el ${type}.`,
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
        title={title}
        currentStep={1}
        totalSteps={1}
        onBack={onClose}
        onContinue={handleRegister}
        continueLabel={`Registrar ${isIngreso ? "Ingreso" : "Descuento"}`}
        isSubmitting={isPending}
      >
        <div className="space-y-6 animate-in fade-in duration-500">
          <div className="bg-blue-50 p-3 rounded-xl border border-blue-100">
            <p className="text-[10px] text-blue-500 font-bold uppercase">
              Farmacia Destino:
            </p>
            <p className="text-sm font-semibold">
              {selectedPharmacy?.name || "No seleccionada"}
            </p>
          </div>

          <div className="flex flex-col gap-5 max-w-md">
            <FormInput
              label={`Concepto del ${isIngreso ? "Ingreso" : "Descuento"}:`}
              placeholder={
                isIngreso
                  ? "Ej: REINTEGRO DE SEGURO"
                  : "Ej: DESCUENTO POR PRONTO PAGO"
              }
              value={formData.nombre}
              onChange={(v: string) => setFormData({ ...formData, nombre: v })}
            />

            <FormInput
              label="Monto Total ($):"
              placeholder="0.00"
              type="number"
              value={formData.monto}
              onChange={(v: string) => setFormData({ ...formData, monto: v })}
            />
          </div>

          <p className="text-[10px] text-slate-400 font-medium italic text-center px-4">
            Este {type} se verá reflejado automáticamente en el cálculo de la
            utilidad bruta.
          </p>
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
