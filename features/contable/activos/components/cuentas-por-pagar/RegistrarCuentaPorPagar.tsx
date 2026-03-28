"use client";

import { useState } from "react";
import { MultiStepModal } from "@/components/shared/modals/MultiStepModal";
import { FormInput } from "@/components/shared/modals/FormInput";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { useApiMutation } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import { useNegocioStore } from "@/store/useNegocioStore";
import { FormatUtils } from "@/lib/utils/format-utils";
import { NegocioIndicator } from "@/components/shared/indicators/SelectorIndicator";

export default function RegistrarCuentaModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const selectedNegocio = useNegocioStore((s) => s.selectedNegocio);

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
    if (!selectedNegocio?.id) {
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

    if (!FormatUtils.validateAmount(formData.monto, true)) {
      setNotification({
        show: true,
        type: "error",
        title: "Monto inválido",
        message:
          "Para cuentas por cobrar, el monto debe ser mayor o igual a 1.",
      });
      return;
    }

    const date = new Date();
    const periodo = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
    const cleanId = selectedNegocio.id.split(":")[1] || selectedNegocio.id;
    const id_doc = `${cleanId}_${periodo}`;

    const label = formData.tipo === "cliente" ? "Clientes" : "Empleados";

    mutate(
      {
        url: `/admin/reportes/${id_doc}/movimientos`,
        body: {
          tipo_cuenta: "Activo",
          categoria: "Cuentas por Cobrar",
          concepto: `${label} - ${formData.nombre.toUpperCase()}`,
          monto: parseFloat(formData.monto),
          estado: "Pendiente", // Debería ser pendiente si es por cobrar
          detalles_factura: {
            rif: "N/A",
            numero_factura: `CXC-${Date.now()}`,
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
          // Refrescamos los datos del reporte
          queryClient.invalidateQueries({ queryKey: ["accountant"] });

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
          <NegocioIndicator name={selectedNegocio?.name} />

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
