"use client";

import { useState } from "react";
import { MultiStepModal } from "@/components/shared/modals/MultiStepModal";
import { FormInput } from "@/components/shared/modals/FormInput";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { useApiMutation } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import { usePharmacyStore } from "@/store/usePharmaciesStore";

export default function RegistrarCuentaModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  // Estado inicial con el selector de tipo
  const [formData, setFormData] = useState({
    tipo: "cliente", // Valor por defecto
    nombre: "",
    monto: "",
  });

  const [notification, setNotification] = useState({
    show: false,
    type: "success" as "success" | "error",
    title: "",
    message: "",
  });

  const { mutate, isPending } = useApiMutation("post", "");

  const handleContinue = () => {
    // 1. Validación de Farmacia y campos
    if (!selectedPharmacy?.id) {
      setNotification({
        show: true,
        type: "error",
        title: "Farmacia requerida",
        message: "Por favor, seleccione una farmacia primero.",
      });
      return;
    }

    if (!formData.nombre || !formData.monto) {
      setNotification({
        show: true,
        type: "error",
        title: "Campos incompletos",
        message: "El nombre y el monto son obligatorios.",
      });
      return;
    }

    // 2. Construcción del ID Documento (ID_YYYY_MM)
    const date = new Date();
    const periodo = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
    const id_doc = `${selectedPharmacy.id}_${periodo}`;

    // 3. Mapeo de endpoints según el selector
    const endpointMap: Record<string, string> = {
      cliente: "cxc-cliente",
      empleado: "cxc-empleado",
      // otro: "cxc-otro",
    };

    const targetEndpoint = endpointMap[formData.tipo];

    mutate(
      {
        url: `/admin/reportes/${id_doc}/activos/${targetEndpoint}`,
        body: {
          nombre: formData.nombre.toUpperCase(),
          monto: parseFloat(formData.monto),
        },
      },
      {
        onSuccess: () => {
          // Refrescamos los datos del reporte
          queryClient.invalidateQueries({ queryKey: ["reporte-mensual"] });

          setNotification({
            show: true,
            type: "success",
            title: "Registro Exitoso",
            message: `Cuenta por ${formData.tipo} agregada correctamente.`,
          });
          setFormData({ ...formData, nombre: "", monto: "" });
        },
        onError: (err: any) => {
          setNotification({
            show: true,
            type: "error",
            title: "Error de servidor",
            message:
              err.response?.data?.message || "No se pudo registrar la cuenta.",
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
        title="Registrar Cuenta por Cobrar"
        currentStep={1}
        totalSteps={1}
        onContinue={handleContinue}
        isSubmitting={isPending}
        continueLabel="Registrar"
      >
        <div className="space-y-6">
          {/* Visualizador de Farmacia Seleccionada */}
          <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
            <p className="text-[10px] text-blue-600 font-black uppercase tracking-tighter">
              Farmacia Seleccionada:
            </p>
            <p className="text-sm font-bold text-gray-700">
              {selectedPharmacy?.name || "No seleccionada"}
            </p>
          </div>

          <div className="space-y-4">
            {/* SELECTOR DE TIPO DE CUENTA */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-gray-500 uppercase ml-1">
                Tipo de Cuenta:
              </label>
              <select
                value={formData.tipo}
                onChange={(e) =>
                  setFormData({ ...formData, tipo: e.target.value })
                }
                className="w-full p-3 bg-gray-100 border-none rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer"
              >
                <option value="cliente">Cuenta por Cobrar: Cliente</option>
                <option value="empleado">Cuenta por Cobrar: Empleado</option>
                {/* <option value="otro">Cuenta por Cobrar: Otros</option> */}
              </select>
            </div>

            <FormInput
              label="Nombre / Razón Social: *"
              placeholder="Ej: FARMATODO C.A o JUAN PEREZ"
              value={formData.nombre}
              onChange={(v) => setFormData({ ...formData, nombre: v })}
            />

            <FormInput
              label="Monto ($): *"
              type="number"
              placeholder="0.00"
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
          setNotification((prev) => ({ ...prev, show: false }));
          if (notification.type === "success") onClose();
        }}
      />
    </>
  );
}
