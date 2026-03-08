"use client";

import {
  RiCloseLine,
  RiStore2Line,
  RiMapPin2Line,
  RiBankLine,
  RiSmartphoneLine,
} from "react-icons/ri";
import { useAuthStore } from "@/store/useAuthStore";

export function VerFarmaciaModal({
  isOpen,
  onClose,
  data,
}: {
  isOpen: boolean;
  onClose: () => void;
  data: any;
}) {
  if (!isOpen || !data) return null;

  const { profile } = useAuthStore();

  const getPaymentAccount = () => {
    if (
      Array.isArray(data.account_payment) &&
      data.account_payment.length > 0
    ) {
      return data.account_payment[0];
    }
    if (data.payment && !Array.isArray(data.payment)) return data.payment;
    return null;
  };

  const paymentData = getPaymentAccount();
  const pagoMovilList = Array.isArray(data.payment_pago_movil)
    ? data.payment_pago_movil
    : [];

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
        <div className="bg-white rounded-[2.5rem] w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col animate-in zoom-in-95 duration-200">
          {/* Header */}
          <div className="flex items-center justify-between p-7 border-b border-gray-100 bg-white sticky top-0 z-10">
            <div className="flex items-center gap-3">
              <span className="w-2 h-8 bg-[#dc2b1a] rounded-full"></span>
              <h2 className="text-2xl font-black text-gray-800 tracking-tight">
                Ficha Técnica de Farmacia
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-gray-600"
            >
              <RiCloseLine size={28} />
            </button>
          </div>

          <div className="p-8 overflow-y-auto flex-1 custom-scrollbar bg-white space-y-10">
            {/* 1. Identificación */}
            <Section
              title="Identificación y Registro"
              icon={<RiStore2Line size={18} />}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-8 gap-x-12">
                <InfoItem label="Nombre Fiscal" value={data.name} />
                <InfoItem label="RIF" value={data.rif} />
                <InfoItem
                  label="Grupo"
                  value={profile?.name_group}
                />
                <InfoItem label="Código Sanitario" value={data.health_code} />
                <InfoItem label="MPPS" value={data.mpps} />
                <InfoItem
                  label="Mes Aniversario"
                  value={data.anniversary_month}
                />
              </div>
            </Section>

            {/* 2. Ubicación */}
            <Section
              title="Ubicación Geográfica"
              icon={<RiMapPin2Line size={18} />}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-y-8 gap-x-12">
                <InfoItem
                  label="Coordenadas"
                  value={
                    data.geolocation?.coordinates
                      ? `${data.geolocation.coordinates[1]}, ${data.geolocation.coordinates[0]}`
                      : "No registradas"
                  }
                />
                <div className="flex flex-col gap-2.5">
                  <span className="text-[10px] font-black text-gray-300 uppercase tracking-[0.2em] pl-0.5">
                    Mapa
                  </span>
                  {data.geolocation?.coordinates ? (
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${data.geolocation.coordinates[1]},${data.geolocation.coordinates[0]}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 underline text-sm font-bold hover:text-blue-800"
                    >
                      Ver en Google Maps
                    </a>
                  ) : (
                    <span className="text-gray-300 font-normal italic text-sm">
                      Sin ubicación
                    </span>
                  )}
                </div>
              </div>
            </Section>

            {/* 3. Datos Bancarios */}
            <Section
              title="Cuenta Bancaria Principal"
              icon={<RiBankLine size={18} />}
            >
              {paymentData ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-8 gap-x-12">
                  <InfoItem label="Titular" value={paymentData.name} />
                  <InfoItem
                    label="Número de Cuenta"
                    value={paymentData.bank_account}
                    isCode
                  />
                  <InfoItem
                    label="Cedula/RIF Titular"
                    value={paymentData.cedula}
                  />
                </div>
              ) : (
                <p className="text-gray-400 italic text-sm">
                  No hay información bancaria registrada.
                </p>
              )}
            </Section>

            {/* 4. Pago Móvil */}
            <Section
              title="Métodos de Pago Móvil"
              icon={<RiSmartphoneLine size={18} />}
            >
              {pagoMovilList.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {pagoMovilList.map((pm: any, idx: number) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-gray-50 border border-gray-100 flex flex-col gap-1"
                    >
                      <span className="text-xs font-bold text-blue-600 mb-1">
                        Cuenta #{idx + 1}
                      </span>
                      <div className="flex justify-between">
                        <span className="text-gray-500 text-xs">Banco:</span>
                        <span className="font-bold text-gray-800 text-sm">
                          {pm.bank || pm.banck}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500 text-xs">Teléfono:</span>
                        <span className="font-bold text-gray-800 text-sm">
                          {pm.number}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500 text-xs">RIF:</span>
                        <span className="font-bold text-gray-800 text-sm">
                          {pm.rif}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-400 italic text-sm">
                  No hay pago móvil registrado.
                </p>
              )}
            </Section>
          </div>

          {/* Footer */}
          <div className="p-7 bg-gray-50/50 border-t border-gray-100 flex items-center justify-end gap-5">
            <button
              onClick={onClose}
              className="px-8 py-4.5 bg-gray-800 text-white font-black rounded-2xl hover:bg-black transition-all active:scale-95 text-xs uppercase tracking-widest flex items-center gap-2"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #fdfdfd;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e5e7eb;
          border-radius: 10px;
          border: 2px solid #fdfdfd;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #dc2b1a;
        }
      `}</style>
    </>
  );
}

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
      <h3 className="text-[#dc2b1a] text-[10px] font-black uppercase tracking-[0.3em] mb-7 flex items-center gap-3 border-l-4 border-[#dc2b1a] pl-3">
        <span className="text-lg opacity-50 text-[#dc2b1a]">{icon}</span>
        {title}
      </h3>
      {children}
    </div>
  );
}

function InfoItem({
  label,
  value,
  isCode = false,
}: {
  label: string;
  value?: string;
  isCode?: boolean;
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <span className="text-[10px] font-black text-gray-300 uppercase tracking-[0.2em] pl-0.5">
        {label}
      </span>
      <span
        className={`text-base font-black text-gray-700 tracking-tight leading-tight ${isCode ? "font-mono text-gray-600" : ""}`}
      >
        {value || (
          <span className="text-gray-300 font-normal italic text-sm">---</span>
        )}
      </span>
    </div>
  );
}
