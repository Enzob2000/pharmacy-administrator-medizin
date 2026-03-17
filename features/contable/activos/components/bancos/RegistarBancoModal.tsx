"use client";

import { useState } from "react";
import { MultiStepModal } from "@/components/shared/modals/MultiStepModal";
import { FormInput, FormSelect } from "@/components/shared/modals/FormInput";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { useApiMutation } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import { usePharmacyStore } from "@/store/usePharmaciesStore";

const VENEZUELAN_BANKS = [
  { label: "BANCO DE VENEZUELA", value: "0102" },
  { label: "VENEZOLANO DE CRÉDITO", value: "0104" },
  { label: "BANCO MERCANTIL", value: "0105" },
  { label: "BANCO PROVINCIAL", value: "0108" },
  { label: "BANCO EXTERIOR", value: "0114" },
  { label: "BANCO OCCIDENTAL DE DESCUENTO (BOD)", value: "0116" },
  { label: "BANCO CARONÍ", value: "0128" },
  { label: "BANESCO", value: "0134" },
  { label: "BANCO PLAZA", value: "0138" },
  { label: "BANCO FONDO COMÚN (BFC)", value: "0151" },
  { label: "100% BANCO", value: "0156" },
  { label: "BANCO DEL SUR", value: "0157" },
  { label: "BANCO DEL TESORO", value: "0163" },
  { label: "BANCO AGRÍCOLA DE VENEZUELA", value: "0166" },
  { label: "BANCRECER", value: "0168" },
  { label: "MIBANCO", value: "0169" },
  { label: "BANCO ACTIVO", value: "0171" },
  { label: "BANCAMIGA", value: "0172" },
  { label: "BANPLUS", value: "0174" },
  { label: "BANCO BICENTENARIO DEL PUEBLO", value: "0175" },
  { label: "BANCARIBE", value: "0114" },
  { label: "BNC (BANCO NACIONAL DE CRÉDITO)", value: "0191" },
  { label: "R4 BANCO MICFRONINANCIERO", value: "0169" },
];
export function RegistrarBancoModal({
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
    bancoCodigo: "0102",
    cuentaCuerpo: "", // Solo los 16 dígitos
    rifNumero: "",
    rifSufijo: "",
  });

  const { mutate, isPending } = useApiMutation("post", "");

  const handleContinue = () => {
    const missingFields = [];

    if (!selectedPharmacy?.id) missingFields.push("Farmacia");

    // Validación RIF
    const rifVal = parseInt(formData.rifNumero);
    if (isNaN(rifVal) || rifVal < 10000000 || rifVal > 999999999) {
      missingFields.push("RIF (rango 10M - 999M)");
    }
    if (!formData.rifSufijo) missingFields.push("Dígito RIF");

    // Validación Cuenta (16 dígitos tras el prefijo)
    if (formData.cuentaCuerpo.length !== 16) {
      missingFields.push("Cuenta (faltan dígitos)");
    }

    if (missingFields.length > 0) {
      setNotification({
        show: true,
        type: "error",
        title: "Datos incompletos",
        message: `Por favor verifica: ${missingFields.join(", ")}.`,
      });
      return;
    }

    const date = new Date();
    const periodo = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
    const cleanId =
      selectedPharmacy?.id.split(":")[1] || selectedPharmacy?.id || "";
    const id_doc = `${cleanId}_${periodo}`;

    const bankName =
      VENEZUELAN_BANKS.find((b) => b.value === formData.bancoCodigo)?.label ||
      "";
    const accountNumber = `${formData.bancoCodigo}${formData.cuentaCuerpo}`;

    mutate(
      {
        url: `/admin/reportes/${id_doc}/movimientos`,
        body: {
          tipo_cuenta: "Activo",
          categoria: "Bancos",
          concepto: bankName,
          monto: 0, // El saldo se carga inicialmente en 0 o se pide un saldo inicial?
          // Según el modal anterior, no había campo de monto, era solo registro de cuenta.
          // Pero el esquema requiere monto. Podríamos agregar un campo o dejarlo en 0.
          // El esquema de Accountant.md dice que MovimientoFinanciero tiene monto.
          estado: "Pagado",
          detalles_factura: {
            rif: `J-${formData.rifNumero}-${formData.rifSufijo}`,
            numero_factura: accountNumber,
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
            message: "El banco ha sido registrado correctamente.",
          });
          setFormData({
            bancoCodigo: "0102",
            cuentaCuerpo: "",
            rifNumero: "",
            rifSufijo: "",
          });
        },
        onError: (err: any) => {
          setNotification({
            show: true,
            type: "error",
            title: "Error de Servidor",
            message:
              err.response?.data?.message || "No se pudo registrar el banco.",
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
        title="Registrar Banco"
        currentStep={1}
        totalSteps={1}
        onContinue={handleContinue}
        continueLabel="Registrar"
        isSubmitting={isPending}
      >
        <div className="space-y-6 animate-in fade-in duration-500">
          {/* Indicador de Farmacia */}
          <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100">
            <p className="text-[10px] text-blue-500 font-black uppercase tracking-widest mb-1">
              Farmacia Receptora:
            </p>
            <p className="text-sm font-bold text-gray-700">
              {selectedPharmacy?.name || "Seleccione una farmacia"}
            </p>
          </div>

          <div className="space-y-5">
            {/* RIF */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-gray-500 uppercase ml-1">
                RIF de la Entidad *
              </label>
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <span className="absolute left-3 top-3.5 text-gray-400 font-bold text-sm">
                    J-
                  </span>
                  <input
                    type="text"
                    placeholder="12345678"
                    className="w-full p-3 pl-8 bg-gray-100 rounded-xl text-sm font-bold outline-none"
                    value={formData.rifNumero}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        rifNumero: e.target.value
                          .replace(/\D/g, "")
                          .slice(0, 8),
                      })
                    }
                  />
                </div>
                <div className="w-16">
                  <input
                    type="text"
                    placeholder="0"
                    className="w-full p-3 bg-gray-100 rounded-xl text-sm font-bold text-center outline-none"
                    value={formData.rifSufijo}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        rifSufijo: e.target.value
                          .replace(/\D/g, "")
                          .slice(0, 1),
                      })
                    }
                  />
                </div>
              </div>
            </div>

            {/* SELECCIÓN DE BANCO */}
            <FormSelect
              label="Entidad Bancaria *"
              value={formData.bancoCodigo}
              onChange={(v) => setFormData({ ...formData, bancoCodigo: v })}
              options={VENEZUELAN_BANKS}
            />

            {/* NÚMERO DE CUENTA */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-gray-500 uppercase ml-1">
                Número de Cuenta (20 dígitos) *
              </label>
              <div className="flex gap-2">
                <div className="w-24 p-3 bg-blue-600 text-white rounded-xl text-sm font-black text-center shadow-sm">
                  {formData.bancoCodigo}
                </div>
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder="1234567890123456"
                    className="w-full p-3 bg-gray-100 rounded-xl text-sm font-bold tracking-widest outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.cuentaCuerpo}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        cuentaCuerpo: e.target.value
                          .replace(/\D/g, "")
                          .slice(0, 16),
                      })
                    }
                  />
                </div>
              </div>
              <div className="flex justify-between px-1">
                <p className="text-[10px] text-gray-400 italic">
                  Prefijo automático:{" "}
                  {
                    VENEZUELAN_BANKS.find(
                      (b) => b.value === formData.bancoCodigo,
                    )?.label
                  }
                </p>
                <p
                  className={`text-[10px] font-bold ${formData.cuentaCuerpo.length === 16 ? "text-green-500" : "text-amber-500"}`}
                >
                  {formData.cuentaCuerpo.length}/16 dígitos
                </p>
              </div>
            </div>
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
