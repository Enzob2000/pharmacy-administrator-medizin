"use client";

import { MultiStepModal } from "@/components/shared/modals/MultiStepModal";

interface DetalleFacturaModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: any;
}

export function DetalleFacturaModal({
  isOpen,
  onClose,
  data,
}: DetalleFacturaModalProps) {
  if (!data) return null;

  return (
    <MultiStepModal
      isOpen={isOpen}
      onClose={onClose}
      title="Detalle del Documento"
      currentStep={1}
      totalSteps={1}
      onContinue={onClose}
      continueLabel="Cerrar"
    >
      <div className="space-y-6 bg-gray-50/50 p-6 rounded-3xl border border-gray-100">
        <div className="grid grid-cols-2 gap-6">
          <DetailItem
            label="Nº Factura / Registro"
            value={data.numero}
            accent
          />
          <DetailItem
            label="Fecha"
            value={data.fecha?.split("T")[0] || "---"}
          />
          <DetailItem
            label="Tipo de Caja"
            value={data.tipo}
            badge={
              data.tipo === "General"
                ? "bg-indigo-100 text-indigo-600"
                : "bg-amber-100 text-amber-600"
            }
          />
          <DetailItem
            label="Monto Total"
            value={`$ ${Number(data.monto || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
            bold
          />
        </div>

        <div className="pt-4 border-t border-gray-200">
          <DetailItem label="Nombre / Empresa" value={data.nombre} fullWidth />
        </div>

        {data.tipo === "General" && (
          <div className="pt-4 border-t border-gray-200 grid grid-cols-2 gap-6">
            <DetailItem label="RIF" value={data.rif || "---"} />
            <DetailItem
              label="Retiene IVA"
              value={data.retiene_iva ? "Sí" : "No"}
            />
            <DetailItem
              label="Monto Exento"
              value={`$ ${Number(data.monto_exento || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
            />
            <DetailItem
              label="Base Imponible"
              value={`$ ${Number(data.base_imponible || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
            />
            <DetailItem
              label="IVA"
              value={`$ ${Number(data.iva || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
            />
            <DetailItem
              label="Descuento"
              value={`$ ${Number(data.descuento || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
            />
          </div>
        )}

        {data.observaciones && (
          <div className="pt-4 border-t border-gray-200">
            <DetailItem
              label="Observaciones"
              value={data.observaciones}
              fullWidth
            />
          </div>
        )}
      </div>
    </MultiStepModal>
  );
}

function DetailItem({
  label,
  value,
  accent = false,
  bold = false,
  fullWidth = false,
  badge,
}: {
  label: string;
  value: string;
  accent?: boolean;
  bold?: boolean;
  fullWidth?: boolean;
  badge?: string;
}) {
  return (
    <div className={fullWidth ? "col-span-2" : ""}>
      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">
        {label}
      </p>
      {badge ? (
        <span
          className={`px-3 py-1 rounded-lg text-xs font-black uppercase ${badge}`}
        >
          {value}
        </span>
      ) : (
        <p
          className={`text-sm ${accent ? "text-indigo-600 font-black" : bold ? "text-gray-900 font-black text-base" : "text-gray-700 font-bold"}`}
        >
          {value}
        </p>
      )}
    </div>
  );
}
