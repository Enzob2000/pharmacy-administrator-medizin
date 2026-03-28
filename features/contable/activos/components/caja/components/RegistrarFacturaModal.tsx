"use client";

import { useState, useEffect } from "react";
import { MultiStepModal } from "@/components/shared/modals/MultiStepModal";
import { FormInput } from "@/components/shared/modals/FormInput";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { useApiMutation } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import { useNegocioStore } from "@/store/useNegocioStore";
import { FormatUtils } from "@/lib/utils/format-utils";
import { NegocioIndicator } from "@/components/shared/indicators/SelectorIndicator";

interface RegistrarFacturaModalProps {
  isOpen: boolean;
  onClose: () => void;
  tipoCaja: "GENERAL" | "CHICA";
}

export function RegistrarFacturaModal({
  isOpen,
  onClose,
  tipoCaja,
}: RegistrarFacturaModalProps) {
  const queryClient = useQueryClient();
  const [step, setStep] = useState(1);
  const selectedNegocio = useNegocioStore((s) => s.selectedNegocio);

  const [notification, setNotification] = useState({
    show: false,
    type: "success" as "success" | "error",
    title: "",
    message: "",
  });

  const [formData, setFormData] = useState({
    rif: "",
    nombre_empresa: "",
    numero_factura: "",
    fecha_factura: "",
    fecha_vencimiento: "",
    monto_exento: "",
    base_imponible: "",
    iva: "",
    descuento: "",
    monto_total: "",
    retiene_iva: false,
    monto: "",
  });

  useEffect(() => {
    if (isOpen) setStep(1);
  }, [isOpen]);

  // Helper para convertir string "YYYY-MM-DD" a formato ISO DateTime
  const toDateTime = (dateStr: string) => {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    // Añadimos la hora actual o reseteamos a medianoche según prefieras
    return date.toISOString();
  };

  const { mutate, isPending } = useApiMutation("post", "");

  const handleFinish = () => {
    // Validaciones de montos y fechas antes de mutar
    const missingFields = [];
    if (!selectedNegocio?.id) missingFields.push("Farmacia");

    // Validación de fecha de vencimiento
    if (
      isGeneral &&
      !FormatUtils.validateDates(
        formData.fecha_factura,
        formData.fecha_vencimiento,
      )
    ) {
      missingFields.push(
        "Fecha de vencimiento (debe ser posterior a la factura)",
      );
    }

    // Validación de montos positivos
    const montoPrincipal = isGeneral ? formData.monto_total : formData.monto;
    if (!FormatUtils.validateAmount(montoPrincipal, true)) {
      missingFields.push("Monto (debe ser mayor o igual a 1)");
    }

    if (missingFields.length > 0) {
      setNotification({
        show: true,
        type: "error",
        title: "Validación Fallida",
        message: `Por favor corrige: ${missingFields.join(", ")}`,
      });
      return;
    }

    const date = new Date();
    const cleanId = selectedNegocio!.id.split(":")[1] || selectedNegocio!.id;
    const id_doc = `${cleanId}_${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;

    const url = `/admin/reportes/${id_doc}/movimientos`;

    const payload = {
      tipo_cuenta: "Activo",
      categoria: tipoCaja === "GENERAL" ? "Caja General" : "Caja Chica",
      concepto:
        tipoCaja === "GENERAL"
          ? formData.nombre_empresa.toUpperCase()
          : `Gasto Menor: ${formData.numero_factura}`,
      monto: parseFloat(montoPrincipal),
      detalles_factura:
        tipoCaja === "GENERAL"
          ? {
              rif: formData.rif.toUpperCase().startsWith("J-")
                ? formData.rif.toUpperCase()
                : `J-${formData.rif.toUpperCase()}`,
              numero_factura: formData.numero_factura,
              fecha_factura: toDateTime(formData.fecha_factura),
              fecha_vencimiento: toDateTime(formData.fecha_vencimiento),
              monto_exento: Math.max(
                0,
                parseFloat(formData.monto_exento || "0"),
              ),
              base_imponible: Math.max(
                0,
                parseFloat(formData.base_imponible || "0"),
              ),
              iva: Math.max(0, parseFloat(formData.iva || "0")),
              descuento: Math.max(0, parseFloat(formData.descuento || "0")),
            }
          : {
              rif: "N/A",
              numero_factura: formData.numero_factura,
              fecha_factura: toDateTime(formData.fecha_factura),
              fecha_vencimiento: toDateTime(formData.fecha_factura),
              monto_exento: 0,
              base_imponible: parseFloat(formData.monto),
              iva: 0,
              descuento: 0,
            },
    };

    mutate(
      { url, body: payload },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["accountant"] });
          setNotification({
            show: true,
            type: "success",
            title: "¡Registro Exitoso!",
            message: "La factura ha sido guardada correctamente.",
          });
          resetForm();
        },
        onError: (err: any) => {
          setNotification({
            show: true,
            type: "error",
            title: "Error de Servidor",
            message: err.response?.data?.message || "No se pudo registrar.",
          });
        },
      },
    );
  };

  const resetForm = () => {
    setFormData({
      rif: "",
      nombre_empresa: "",
      numero_factura: "",
      fecha_factura: "",
      fecha_vencimiento: "",
      monto_exento: "",
      base_imponible: "",
      iva: "",
      descuento: "",
      monto_total: "",
      retiene_iva: false,
      monto: "",
    });
  };

  const isGeneral = tipoCaja === "GENERAL";
  const totalSteps = isGeneral ? 2 : 1;

  return (
    <>
      <MultiStepModal
        isOpen={isOpen}
        onClose={onClose}
        title={`Registrar Factura - Caja ${tipoCaja === "GENERAL" ? "General" : "Chica"}`}
        currentStep={step}
        totalSteps={totalSteps}
        onBack={step === 1 ? onClose : () => setStep(1)}
        onContinue={step === totalSteps ? handleFinish : () => setStep(2)}
        continueLabel={step === totalSteps ? "Registrar" : "Continuar"}
        isSubmitting={isPending}
      >
        <div className="space-y-6 animate-in fade-in duration-500">
          {/* Info Negocio Actual */}
          <NegocioIndicator name={selectedNegocio?.name} />

          {/* CAJA CHICA */}
          {!isGeneral && (
            <div className="flex flex-col gap-5">
              <FormInput
                label="Fecha de la Factura: *"
                type="date"
                value={formData.fecha_factura}
                onChange={(v) => setFormData({ ...formData, fecha_factura: v })}
              />
              <FormInput
                label="Monto ($): *"
                type="number"
                placeholder="0.00"
                value={formData.monto}
                onChange={(v) =>
                  setFormData({
                    ...formData,
                    monto: Math.max(0, parseFloat(v)).toString(),
                  })
                }
              />
              <FormInput
                label="Número de Factura: *"
                placeholder="Escribe el número"
                value={formData.numero_factura}
                onChange={(v) =>
                  setFormData({ ...formData, numero_factura: v })
                }
              />
            </div>
          )}

          {/* CAJA GENERAL - PASO 1 */}
          {isGeneral && step === 1 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <FormInput
                label="RIF: *"
                placeholder="J-1234..."
                value={formData.rif}
                onChange={(v) => setFormData({ ...formData, rif: v })}
              />
              <FormInput
                label="Monto Total: *"
                type="number"
                placeholder="0.00"
                value={formData.monto_total}
                onChange={(v) =>
                  setFormData({
                    ...formData,
                    monto_total: Math.max(0, parseFloat(v)).toString(),
                  })
                }
              />
              <FormInput
                label="Empresa: *"
                placeholder="Nombre..."
                value={formData.nombre_empresa}
                onChange={(v) =>
                  setFormData({ ...formData, nombre_empresa: v })
                }
              />
              <FormInput
                label="Número Factura: *"
                placeholder="0001"
                value={formData.numero_factura}
                onChange={(v) =>
                  setFormData({ ...formData, numero_factura: v })
                }
              />
              <FormInput
                label="Fecha Factura: *"
                type="date"
                value={formData.fecha_factura}
                onChange={(v) => setFormData({ ...formData, fecha_factura: v })}
              />
              <FormInput
                label="Vencimiento: *"
                type="date"
                value={formData.fecha_vencimiento}
                onChange={(v) =>
                  setFormData({ ...formData, fecha_vencimiento: v })
                }
              />
            </div>
          )}

          {/* CAJA GENERAL - PASO 2 */}
          {isGeneral && step === 2 && (
            <div className="flex flex-col gap-5">
              <FormInput
                label="Monto Exento:"
                type="number"
                placeholder="0.00"
                value={formData.monto_exento}
                onChange={(v) => setFormData({ ...formData, monto_exento: v })}
              />
              <FormInput
                label="Base Imponible:"
                type="number"
                placeholder="0.00"
                value={formData.base_imponible}
                onChange={(v) =>
                  setFormData({ ...formData, base_imponible: v })
                }
              />
              <FormInput
                label="IVA:"
                type="number"
                placeholder="0.00"
                value={formData.iva}
                onChange={(v) => setFormData({ ...formData, iva: v })}
              />
              <FormInput
                label="Descuento:"
                type="number"
                placeholder="0.00"
                value={formData.descuento}
                onChange={(v) => setFormData({ ...formData, descuento: v })}
              />
            </div>
          )}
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
