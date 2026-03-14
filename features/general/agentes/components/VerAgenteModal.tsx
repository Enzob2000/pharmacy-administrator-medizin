"use client";

import React, { useState } from "react";
import {
  RiCloseLine,
  RiShieldCheckLine,
  RiHashtag,
  RiMailLine,
  RiCake2Line,
  RiSmartphoneLine,
  RiStore2Line,
} from "react-icons/ri";

export function VerAgenteModal({
  isOpen,
  onClose,
  data,
}: {
  isOpen: boolean;
  onClose: () => void;
  data: any;
}) {
  const [activeTab, setActiveTab] = useState<"resumen" | "permisos">("resumen");

  if (!isOpen || !data) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-[2.5rem] w-full max-w-3xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-7 border-b border-gray-100 bg-white sticky top-0 z-10">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <span className="w-2 h-8 bg-blue-600 rounded-full"></span>
              <h2 className="text-2xl font-black text-gray-800 tracking-tight">
                Perfil del Agente
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400"
            >
              <RiCloseLine size={28} />
            </button>
          </div>

          <div className="flex gap-2 p-1.5 bg-gray-100 rounded-2xl w-fit">
            <TabNav
              active={activeTab === "resumen"}
              onClick={() => setActiveTab("resumen")}
              icon={<RiHashtag />}
              label="Información"
            />
            <TabNav
              active={activeTab === "permisos"}
              onClick={() => setActiveTab("permisos")}
              icon={<RiShieldCheckLine />}
              label="Permisos y Accesos"
            />
          </div>
        </div>

        {/* Body */}
        <div className="p-8 overflow-y-auto flex-1 custom-scrollbar bg-white">
          {activeTab === "resumen" ? (
            <div className="space-y-10 animate-in slide-in-from-bottom-4 duration-300">
              <Section title="Datos Personales" icon={<RiHashtag size={18} />}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <InfoItem
                    label="Nombre de Usuario"
                    value={data.agentUsername}
                    isCode
                  />
                  <InfoItem
                    label="Correo Electrónico"
                    value={data.email}
                    icon={<RiMailLine className="inline mr-1" />}
                  />
                  <InfoItem
                    label="Teléfono"
                    value={data.phoneNumber}
                    icon={<RiSmartphoneLine className="inline mr-1" />}
                  />
                  <InfoItem
                    label="Fecha de Nacimiento"
                    value={data.birthDate}
                    icon={<RiCake2Line className="inline mr-1" />}
                  />
                </div>
              </Section>

              <Section
                title="Asignación Laboral"
                icon={<RiStore2Line size={18} />}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <InfoItem
                    label="Farmacia Asignada"
                    value={data.pharmacyName}
                  />
                  <InfoItem
                    label="Rol en el Sistema"
                    value={data.role?.toUpperCase()}
                  />
                  <InfoItem
                    label="Registro Sanitario"
                    value={data.sanitaryRegistrationNumber}
                  />
                  <InfoItem label="Registro MPP" value={data.mppRegistration} />
                </div>
              </Section>
            </div>
          ) : (
            <div className="space-y-8 animate-in slide-in-from-left-4 duration-300">
              <Section
                title="Módulos Autorizados"
                icon={<RiShieldCheckLine size={18} />}
              >
                <div className="flex flex-wrap gap-3">
                  {data.permits && data.permits.length > 0 ? (
                    data.permits.map((permit: string) => (
                      <div
                        key={permit}
                        className="px-4 py-3 bg-blue-50 border border-blue-100 rounded-2xl flex items-center gap-3 group hover:bg-blue-600 transition-all duration-300"
                      >
                        <div className="w-2 h-2 bg-blue-500 rounded-full group-hover:bg-white" />
                        <span className="text-xs font-black text-blue-700 uppercase tracking-tighter group-hover:text-white">
                          {permit}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-400 italic">
                      Este agente no tiene permisos asignados.
                    </p>
                  )}
                </div>
              </Section>

              <div className="p-6 bg-amber-50 rounded-[2rem] border border-amber-100">
                <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-2">
                  Nota de seguridad
                </p>
                <p className="text-xs text-amber-700 font-medium leading-relaxed">
                  Los permisos listados arriba definen el nivel de acceso del
                  agente a los módulos de la farmacia <b>{data.pharmacyName}</b>
                  . Cualquier cambio debe ser gestionado por el administrador
                  del grupo.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-7 bg-gray-50/50 border-t border-gray-100 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-10 py-4 bg-gray-800 text-white font-black rounded-2xl hover:bg-black transition-all text-xs uppercase tracking-widest"
          >
            Cerrar Perfil
          </button>
        </div>
      </div>
    </div>
  );
}

// Sub-componentes auxiliares
function TabNav({ active, onClick, icon, label }: any) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${
        active
          ? "bg-white text-blue-600 shadow-sm scale-105"
          : "text-gray-400 hover:text-gray-600"
      }`}
    >
      {icon} <span>{label}</span>
    </button>
  );
}

function Section({ title, icon, children }: any) {
  return (
    <div>
      <h3 className="text-blue-600 text-[10px] font-black uppercase tracking-[0.3em] mb-6 flex items-center gap-3 border-l-4 border-blue-600 pl-3">
        {icon} {title}
      </h3>
      {children}
    </div>
  );
}

function InfoItem({ label, value, isCode, icon }: any) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest pl-0.5">
        {label}
      </span>
      <div
        className={`text-base font-black text-gray-700 tracking-tight ${isCode ? "font-mono bg-gray-50 px-2 py-1 rounded-lg w-fit" : ""}`}
      >
        {icon}{" "}
        {value || (
          <span className="text-gray-300 font-normal italic text-sm">
            No registrado
          </span>
        )}
      </div>
    </div>
  );
}
