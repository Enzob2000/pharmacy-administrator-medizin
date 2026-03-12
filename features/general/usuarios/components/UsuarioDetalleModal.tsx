"use client";

import {
  RiUserStarLine,
  RiShieldUserLine,
  RiPhoneLine,
  RiIdCardLine,
  RiCloseLine,
} from "react-icons/ri";

interface UsuarioDetalleModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: any;
}

export function UsuarioDetalleModal({
  isOpen,
  onClose,
  user,
}: UsuarioDetalleModalProps) {
  if (!isOpen || !user) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-2xl bg-white rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-6 right-6 p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors"
          >
            <RiCloseLine size={24} />
          </button>

          <div className="flex items-center gap-6">
            <div className="size-20 rounded-3xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 shadow-inner">
              <RiUserStarLine size={40} className="text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-black tracking-tight leading-none mb-2">
                {user.proprietary?.name || "Sin Nombre"}
              </h2>
              <div className="flex items-center gap-2 px-3 py-1 bg-white/20 rounded-lg w-fit text-xs font-bold border border-white/10">
                <RiShieldUserLine size={14} />
                PERFIL DE GESTIÓN
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Left Column: Personal Info */}
            <div className="space-y-6">
              <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-widest border-b border-blue-50 pb-2 flex items-center gap-2">
                <div className="size-2 rounded-full bg-blue-600 animate-pulse" />
                Información del Responsable
              </h4>

              <div className="grid gap-4">
                <InfoCard
                  label="Nombre"
                  value={user.proprietary?.name}
                  icon={<RiUserStarLine className="text-blue-500" />}
                />
                <InfoCard
                  label="Cédula / ID"
                  value={user.proprietary?.id}
                  icon={<RiIdCardLine className="text-blue-500" />}
                />
                <InfoCard
                  label="Teléfono"
                  value={user.proprietary?.number || "No registrado"}
                  icon={<RiPhoneLine className="text-blue-500" />}
                />
              </div>
            </div>

            {/* Right Column: Platform Info */}
            <div className="space-y-6">
              <h4 className="text-[10px] font-black text-indigo-600 uppercase tracking-widest border-b border-indigo-50 pb-2 flex items-center gap-2">
                <div className="size-2 rounded-full bg-indigo-600 animate-pulse" />
                Credenciales y Acceso
              </h4>

              <div className="space-y-4">
                <div className="p-5 bg-indigo-50/50 rounded-[2rem] border border-indigo-100 flex flex-col gap-1">
                  <p className="text-[10px] font-black text-indigo-400 uppercase tracking-tight">
                    Usuario (Email)
                  </p>
                  <p className="text-base font-black text-indigo-900 italic break-words">
                    {user.credentials?.user || "N/A"}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-tight mb-3 ml-2">
                    Permisos Activos
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(user.permits || []).map((p: any, index: number) => {
                      const permitName =
                        typeof p === "string" ? p : Object.keys(p)[0];
                      return (
                        <span
                          key={index}
                          className="px-4 py-2 bg-white border-2 border-slate-100 text-slate-700 text-[10px] font-black uppercase rounded-2xl shadow-sm"
                        >
                          {permitName}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Info */}
          <div className="pt-6 border-t border-slate-100 flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase">
            <span>Grupo: {user.name_group || "S/N"}</span>
            <span>ID: {user.id || "N/A"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoCard({ label, value, icon }: any) {
  return (
    <div className="flex items-center gap-4 p-4 bg-slate-50/50 rounded-3xl border border-slate-100 transition-all hover:border-blue-200 group">
      <div className="p-2.5 bg-white rounded-2xl shadow-sm border border-slate-100 group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <div>
        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tight">
          {label}
        </p>
        <p className="text-sm font-black text-slate-800">{value || "---"}</p>
      </div>
    </div>
  );
}
