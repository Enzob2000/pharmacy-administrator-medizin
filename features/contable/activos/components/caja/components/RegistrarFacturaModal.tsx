"use client";

import { useState, useEffect } from "react";
import { MultiStepModal } from "@/components/shared/modals/MultiStepModal";
import { FormInput } from "@/components/shared/modals/FormInput";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { useApiMutation } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import { usePharmacyStore } from "@/store/usePharmaciesStore";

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
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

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
    if (!selectedPharmacy?.id) {
      setNotification({
        show: true,
        type: "error",
        title: "Error",
        message: "Debe seleccionar una farmacia primero.",
      });
      return;
    }

    const date = new Date();
    const cleanId = selectedPharmacy.id.split(":")[1] || selectedPharmacy.id;
    const id_doc = `${cleanId}_${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;

    const url = `/admin/reportes/${id_doc}/movimientos`;

    const payload = {
      tipo_cuenta: "Activo",
      categoria: tipoCaja === "GENERAL" ? "Caja General" : "Caja Chica",
      concepto:
        tipoCaja === "GENERAL"
          ? formData.nombre_empresa.toUpperCase()
          : `Gasto Menor: ${formData.numero_factura}`,
      monto:
        tipoCaja === "GENERAL"
          ? parseFloat(formData.monto_total)
          : parseFloat(formData.monto),
      detalles_factura:
        tipoCaja === "GENERAL"
          ? {
              rif: formData.rif.toUpperCase(),
              numero_factura: formData.numero_factura,
              fecha_factura: toDateTime(formData.fecha_factura),
              fecha_vencimiento: toDateTime(formData.fecha_vencimiento),
              monto_exento: parseFloat(formData.monto_exento),
              base_imponible: parseFloat(formData.base_imponible),
              iva: parseFloat(formData.iva),
              descuento: parseFloat(formData.descuento),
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
          {/* Info Farmacia Actual */}
          <div className="bg-blue-50 p-3 rounded-xl border border-blue-100">
            <p className="text-[10px] text-blue-500 font-bold uppercase tracking-widest">
              Farmacia:
            </p>
            <p className="text-sm font-semibold text-gray-700">
              {selectedPharmacy?.name || "No seleccionada"}
            </p>
          </div>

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
                onChange={(v) => setFormData({ ...formData, monto: v })}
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
                onChange={(v) => setFormData({ ...formData, monto_total: v })}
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
