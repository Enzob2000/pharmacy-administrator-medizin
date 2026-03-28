"use client";

import { useState } from "react";
import {
  HiOutlineBell,
  HiOutlineCog,
  HiLogout,
  HiUser,
  HiMenuAlt2,
  HiChevronDown,
  HiOutlineBriefcase,
  HiOutlineCalculator,
  HiSearch,
  HiOfficeBuilding,
} from "react-icons/hi";
import UserAvatar from "@/components/shared/dashboard/UserAvatar";
import { useAuthStore } from "@/store/useAuthStore";
import { useNegocioStore } from "@/store/useNegocioStore";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { signOut } from "next-auth/react";
import { useViewStore } from "@/store/useViewStore";
import { clearAllStores } from "@/lib/clearAllStores";
import api from "@/lib/axios";
import { usePermissions } from "@/hooks/usePermissions";
import {
  buildReportPayload,
  getReportId,
} from "@/features/contable/utils/reportUtils";

interface UserNavbarProps {
  sectionName: string;
  toggleSidebar: () => void;
}

export default function UserNavbar({
  sectionName,
  toggleSidebar,
}: UserNavbarProps) {
  const { profile } = useAuthStore();
  const selectedNegocio = useNegocioStore((state) => state.selectedNegocio);
  const setSelectedNegocio = useNegocioStore(
    (state) => state.setSelectedNegocio,
  );
  const { pharmacies, selectedPharmacy, setSelectedPharmacy } =
    usePharmacyStore();
  const { view, setView } = useViewStore();
  const {
    canToggleView,
    showGestionTab,
    showAdminTab,
    showContableTab,
    showSeniatTab,
  } = usePermissions();

  console.log("[Navbar] View State & Permissions:", {
    view,
    canToggleView,
    profileRole: profile?.role,
    profilePermits: profile?.permits,
    showAdminTab,
    showGestionTab,
  });

  const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);
  const [isPermisosOpen, setIsPermisosOpen] = useState<boolean>(false);
  const [isPharmacyOpen, setIsPharmacyOpen] = useState<boolean>(false);
  const [isViewDropdownOpen, setIsViewDropdownOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredPharmacies = pharmacies.filter((p) =>
    (p.name || "").toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const user = {
    name: profile?.name,
    email: profile?.email,
    avatar: profile?.image || "/Logo.svg",
    role: profile?.role,
  };

  const handleLogout = async () => {
    setIsProfileOpen(false);
    try {
      clearAllStores();
      await signOut({ callbackUrl: "/" });
    } catch (error) {
      console.error("Logout Error:", error);
    }
  };

  const handleAdminViewClick = async () => {
    if (selectedNegocio?.id) {
      const reportId = getReportId(selectedNegocio.id);
      const payload = buildReportPayload(
        reportId,
        profile?.name_group || "Empresa Medicina",
      );

      if (payload) {
        try {
          console.log("[Navbar] IDs usados para crear reporte:", {
            selectedPharmacyId: selectedPharmacy?.id || null,
            selectedNegocioId: selectedNegocio?.id || null,
            reportId,
            payloadIdFarmacia: payload.id_farmacia,
          });
          await api.post("/admin/reportes", payload);
        } catch (error: any) {
          const status = error?.response?.status;
          const message = String(error?.response?.data?.message || error?.message || "");
          const alreadyExists =
            status === 409 ||
            message.toLowerCase().includes("exists") ||
            message.toLowerCase().includes("ya existe");

          if (!alreadyExists) {
            console.error("[Navbar] No se pudo crear el reporte al entrar en ADM:", error);
          }
        }
      }
    }

    setView("ADMINISTRATIVO");
  };

  const navBtnClass =
    "p-2 md:p-2.5 rounded-full bg-slate-50 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 hover:shadow-sm transition-all focus:outline-none flex items-center justify-center border border-slate-100/60";

  const dropdownItemClass =
    "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-tight transition-all hover:bg-slate-50 active:scale-[0.98]";

  return (
    <nav className="bg-white/80 backdrop-blur-md sticky top-0 py-3 lg:py-4 px-4 lg:px-8 flex justify-between items-center border-b border-slate-100/80 z-40 transition-all duration-300">
      {/* SECCIÓN IZQUIERDA: MENÚ + SELECTORES */}
      <div className="flex items-center gap-3 lg:gap-5 min-w-0">
        <button
          onClick={toggleSidebar}
          className="p-2 lg:hidden rounded-xl bg-slate-50 text-indigo-600 hover:bg-indigo-100 transition-colors focus:outline-none border border-slate-100"
        >
          <HiMenuAlt2 size={22} />
        </button>

        <div className="flex items-center gap-2">
          {/* SELECTOR DE FARMACIA */}
          <div className="relative">
            {/* ── BOTÓN ── */}
            <button
              onClick={() => setIsPharmacyOpen(!isPharmacyOpen)}
              className="flex items-center gap-2 p-2 lg:px-4 lg:py-2.5 bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 text-slate-700 rounded-xl lg:rounded-[14px] shadow-sm transition-all font-bold text-sm group"
            >
              <div className="p-1.5 bg-indigo-100 text-indigo-600 rounded-lg group-hover:bg-indigo-200 transition-colors shrink-0">
                <HiOfficeBuilding size={16} />
              </div>
              <span className="hidden lg:block truncate max-w-[160px] xl:max-w-[220px]">
                {selectedPharmacy?.name || "Sucursal"}
              </span>
              <HiChevronDown
                className={`hidden lg:block text-slate-400 size-4 transition-transform duration-200 ${isPharmacyOpen ? "rotate-180" : ""}`}
              />
            </button>

            {isPharmacyOpen && (
              <>
                {/* ── OVERLAY ── */}
                <div
                  className="fixed inset-0 z-[200]"
                  onClick={() => setIsPharmacyOpen(false)}
                />

                {/* ── PANEL DESKTOP: dropdown absolute ── */}
                <div className="hidden lg:block absolute top-full left-0 mt-2 w-72 bg-white border border-slate-200 rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] overflow-hidden z-[201]">
                  <div className="p-3 border-b border-slate-100">
                    <div className="relative">
                      <HiSearch
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        size={15}
                      />
                      <input
                        type="text"
                        placeholder="Buscar farmacia..."
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-100 rounded-xl text-sm focus:outline-none focus:border-indigo-400 transition-all"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        autoFocus
                      />
                    </div>
                  </div>
                  <div className="max-h-[260px] overflow-y-auto p-2">
                    {filteredPharmacies.length > 0 ? (
                      filteredPharmacies.map((pharmacy) => (
                        <button
                          key={pharmacy.id}
                          onClick={() => {
                            setSelectedPharmacy(pharmacy);
                            setSelectedNegocio(pharmacy);
                            setIsPharmacyOpen(false);
                            setSearchQuery("");
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition-all ${
                            selectedPharmacy?.id === pharmacy.id
                              ? "bg-indigo-600 text-white font-semibold"
                              : "text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`w-2 h-2 rounded-full ${selectedPharmacy?.id === pharmacy.id ? "bg-white" : "bg-slate-300"}`}
                            />
                            <span className="truncate">{pharmacy.name}</span>
                          </div>
                          {selectedPharmacy?.id === pharmacy.id && (
                            <HiOfficeBuilding
                              size={14}
                              className="opacity-70 shrink-0"
                            />
                          )}
                        </button>
                      ))
                    ) : (
                      <p className="py-6 text-center text-slate-400 text-xs italic">
                        Sin resultados
                      </p>
                    )}
                  </div>
                </div>

                {/* ── PANEL MOBILE: modal centrado fijo ── */}
                <div className="lg:hidden fixed inset-0 top-80 z-[201] flex items-center justify-center pointer-events-none">
                  <div className="pointer-events-auto w-[88%] max-w-[360px] bg-white rounded-[28px] shadow-[0_25px_60px_rgba(0,0,0,0.35)] overflow-hidden">
                    {/* Header */}
                    <div className="flex items-center justify-between px-6 pt-6 pb-4">
                      <div>
                        <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">
                          Seleccionar
                        </p>
                        <h3 className="text-xl font-black text-slate-800 mt-0.5">
                          Sucursal
                        </h3>
                      </div>
                      <button
                        onClick={() => setIsPharmacyOpen(false)}
                        className="w-9 h-9 flex items-center justify-center bg-slate-100 text-slate-500 rounded-full hover:bg-slate-200 transition-colors font-black text-lg"
                      >
                        ×
                      </button>
                    </div>

                    {/* Search */}
                    <div className="px-4 pb-3 border-b border-slate-100">
                      <div className="relative">
                        <HiSearch
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                          size={17}
                        />
                        <input
                          type="text"
                          placeholder="Buscar farmacia..."
                          className="w-full pl-11 pr-4 py-3.5 bg-slate-50 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-400/30 transition-all"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          autoFocus
                        />
                      </div>
                    </div>

                    {/* List */}
                    <div className="max-h-[40vh] overflow-y-auto p-3 space-y-1">
                      {filteredPharmacies.length > 0 ? (
                        filteredPharmacies.map((pharmacy) => (
                          <button
                            key={pharmacy.id}
                            onClick={() => {
                              setSelectedPharmacy(pharmacy);
                              setSelectedNegocio(pharmacy);
                              setIsPharmacyOpen(false);
                              setSearchQuery("");
                            }}
                            className={`w-full flex items-center justify-between px-4 py-4 rounded-2xl text-sm transition-all ${
                              selectedPharmacy?.id === pharmacy.id
                                ? "bg-indigo-600 text-white font-bold"
                                : "text-slate-700 hover:bg-slate-50 active:bg-slate-100"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-2.5 h-2.5 rounded-full ${selectedPharmacy?.id === pharmacy.id ? "bg-white" : "bg-slate-200"}`}
                              />
                              <span className="truncate font-semibold">
                                {pharmacy.name}
                              </span>
                            </div>
                            {selectedPharmacy?.id === pharmacy.id && (
                              <HiOfficeBuilding
                                size={16}
                                className="opacity-70 shrink-0"
                              />
                            )}
                          </button>
                        ))
                      ) : (
                        <p className="py-10 text-center text-slate-400 text-xs italic">
                          Sin resultados
                        </p>
                      )}
                    </div>

                    {/* Footer */}
                    <div className="p-4 border-t border-slate-100">
                      <button
                        onClick={() => setIsPharmacyOpen(false)}
                        className="w-full py-3.5 bg-slate-100 text-slate-600 font-black text-xs uppercase tracking-widest rounded-[18px] active:scale-95 transition-all"
                      >
                        Cerrar
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* BOTÓN MIS PERMISOS (AZUL) */}
          <div className="relative hidden sm:block">
            <button
              onClick={() => setIsPermisosOpen(!isPermisosOpen)}
              className="flex items-center gap-2 px-5 py-2.5 bg-[#4f86f7] hover:bg-[#3b71e3] text-white rounded-[14px] shadow-sm transition-all font-bold text-sm"
            >
              Mis permisos
              <HiChevronDown
                className={`transition-transform duration-300 ${isPermisosOpen ? "rotate-180" : ""}`}
              />
            </button>

            {isPermisosOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsPermisosOpen(false)}
                />
                <div className="absolute left-0 mt-3 w-64 bg-white border border-slate-100 rounded-2xl shadow-2xl p-5 z-50 animate-in fade-in zoom-in-95 duration-200">
                  <h3 className="text-slate-500 font-black text-xs uppercase tracking-widest mb-4">
                    Documentación
                  </h3>
                  <div className="space-y-4">
                    {["RIF", "Acta constitutiva", "Bomberos", "Sanitarios"].map(
                      (label) => (
                        <div key={label}>
                          <span className="bg-[#4f86f7]/10 text-[#4f86f7] text-[10px] font-black px-2 py-0.5 rounded uppercase">
                            {label}:
                          </span>
                          <p className="text-sm font-bold text-slate-700 mt-1">
                            Nº 12345678-9
                          </p>
                        </div>
                      ),
                    )}
                  </div>
                  <button className="w-full mt-6 py-2.5 bg-[#4f86f7] text-white rounded-xl font-black text-xs uppercase hover:bg-[#3b71e3] transition-colors">
                    Agregar datos
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* SECCIÓN DERECHA: TOGGLE VISTAS + PERFIL */}
      <div className="flex items-center gap-2 md:gap-4">
        {/* TOGGLE DE VISTAS (GESTIÓN / ADMINISTRATIVO / CONTABLE / SENIAT) */}
        {canToggleView && (
          <div className="relative">
            {/* Mobile/MD Toggle Button (Dropdown Trigger) */}
            <div className="xl:hidden">
              <button
                onClick={() => {
                  setIsPermisosOpen(false);
                  setIsProfileOpen(false);
                  setIsPharmacyOpen(false);
                  setIsViewDropdownOpen(!isViewDropdownOpen);
                }}
                className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-50 border border-slate-200/60 text-slate-600 rounded-xl font-bold text-[10px] uppercase transition-all active:scale-95 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-100"
              >
                <HiOutlineCalculator size={14} className="opacity-70" />
                <span className="tracking-tight">
                  Modo: {view.substring(0, 4)}
                </span>
                <HiChevronDown
                  size={12}
                  className={`transition-transform duration-300 opacity-50 ${isViewDropdownOpen ? "rotate-180" : ""}`}
                />
              </button>

              {isViewDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-[100]"
                    onClick={() => setIsViewDropdownOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-100 rounded-2xl shadow-xl p-2 z-[101] animate-in fade-in zoom-in-95 duration-200">
                    <p className="px-3 py-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      Cambiar Vista
                    </p>
                    {/* Define dropdownItemClass here */}
                    {(() => {
                      const dropdownItemClass =
                        "flex items-center gap-3 px-3 py-2 text-sm rounded-xl w-full text-left transition-all font-bold";
                      return (
                        <>
                          {showGestionTab && (
                            <button
                              onClick={() => {
                                setView("OPERATIVA");
                                setIsViewDropdownOpen(false);
                              }}
                              className={`${dropdownItemClass} ${view === "OPERATIVA" ? "bg-indigo-50 text-indigo-600 saturate-[1.2]" : "text-slate-600"}`}
                            >
                              <HiOutlineBriefcase size={16} /> Gestión
                            </button>
                          )}
                          {showAdminTab && (
                            <button
                              onClick={() => {
                                handleAdminViewClick();
                                setIsViewDropdownOpen(false);
                              }}
                              className={`${dropdownItemClass} ${view === "ADMINISTRATIVO" ? "bg-blue-50 text-blue-600 saturate-[1.2]" : "text-slate-600"}`}
                            >
                              <HiOutlineCalculator size={16} /> Administrativo
                            </button>
                          )}
                          {showContableTab && (
                            <button
                              onClick={() => {
                                setView("CONTABLE");
                                setIsViewDropdownOpen(false);
                              }}
                              className={`${dropdownItemClass} ${view === "CONTABLE" ? "bg-slate-100 text-slate-800 saturate-[1.2]" : "text-slate-600"}`}
                            >
                              <HiOutlineCalculator size={16} /> Contable
                            </button>
                          )}
                          {showSeniatTab && (
                            <button
                              onClick={() => {
                                setView("SENIAT");
                                setIsViewDropdownOpen(false);
                              }}
                              className={`${dropdownItemClass} ${view === "SENIAT" ? "bg-rose-50 text-rose-600 saturate-[1.2]" : "text-slate-600"}`}
                            >
                              <HiOutlineCalculator size={16} /> Seniat
                            </button>
                          )}
                        </>
                      );
                    })()}
                  </div>
                </>
              )}
            </div>

            {/* Desktop Layout (XL) */}
            <div className="hidden xl:flex bg-slate-100 p-1.5 rounded-[16px] border border-slate-200 shadow-inner">
              {showGestionTab && (
                <button
                  onClick={() => view !== "OPERATIVA" && setView("OPERATIVA")}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all duration-300 ${
                    view === "OPERATIVA"
                      ? "bg-white text-indigo-600 shadow-md"
                      : "text-slate-500 hover:text-slate-700 font-bold"
                  }`}
                >
                  <HiOutlineBriefcase size={14} />
                  <span>Gestión</span>
                </button>
              )}

              {showAdminTab && (
                <button
                  onClick={handleAdminViewClick}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all duration-300 ${
                    view === "ADMINISTRATIVO"
                      ? "bg-[#0061FF] text-white shadow-md"
                      : "text-slate-500 hover:text-slate-700 font-bold"
                  }`}
                >
                  <HiOutlineCalculator size={14} />
                  <span>Adm.</span>
                </button>
              )}

              {showContableTab && (
                <button
                  onClick={() => view !== "CONTABLE" && setView("CONTABLE")}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all duration-300 ${
                    view === "CONTABLE"
                      ? "bg-slate-700 text-white shadow-md"
                      : "text-slate-500 hover:text-slate-700 font-bold"
                  }`}
                >
                  <HiOutlineCalculator size={14} />
                  <span>Cont.</span>
                </button>
              )}

              {showSeniatTab && (
                <button
                  onClick={() => view !== "SENIAT" && setView("SENIAT")}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all duration-300 ${
                    view === "SENIAT"
                      ? "bg-rose-600 text-white shadow-md"
                      : "text-slate-500 hover:text-slate-700 font-bold"
                  }`}
                >
                  <HiOutlineCalculator size={14} />
                  <span>Seniat</span>
                </button>
              )}
            </div>
          </div>
        )}

        <div className="flex items-center gap-1.5 md:gap-3">
          <button className={navBtnClass} title="Configuración">
            <HiOutlineCog className="w-5 h-5" />
          </button>
          <button className={`${navBtnClass} relative`} title="Notificaciones">
            <HiOutlineBell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 border-2 border-white rounded-full"></span>
          </button>
        </div>

        <div className="h-8 w-px bg-slate-200/60 mx-1 hidden xs:block"></div>

        {/* PERFIL DE USUARIO */}
        <div className="relative">
          <button
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className={`flex items-center gap-2.5 p-1.5 rounded-full transition-all focus:outline-none group border ${
              isProfileOpen
                ? "bg-indigo-50 border-indigo-100 shadow-sm"
                : "hover:bg-slate-50 border-transparent"
            }`}
          >
            <div className="relative">
              <UserAvatar
                src={user.avatar}
                alt={user.name}
                className="w-9 h-9 border-2 border-white ring-1 ring-slate-100"
              />
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full shadow-sm" />
            </div>
            <div className="hidden lg:flex flex-col items-start pr-1 text-left leading-tight">
              <span className="text-xs font-black text-slate-800">
                {user.name?.split(" ")[0] || "Usuario"}
              </span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                {user.role}
              </span>
            </div>
            <HiChevronDown
              className={`text-slate-400 transition-transform duration-300 hidden sm:block ${isProfileOpen ? "rotate-180 text-indigo-600" : ""}`}
            />
          </button>

          {isProfileOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setIsProfileOpen(false)}
              />
              <div className="absolute right-0 mt-3 w-72 bg-white border border-slate-100 rounded-[24px] shadow-[0_20px_50px_rgba(0,0,0,0.1)] py-2 z-50 animate-in fade-in zoom-in-95 duration-200 origin-top-right">
                <div className="px-5 py-6 flex flex-col items-center text-center bg-gradient-to-b from-slate-50/50 to-white border-b border-slate-50">
                  <UserAvatar
                    src={user.avatar}
                    className="w-20 h-20 border-4 border-white shadow-xl mb-4 bg-indigo-50"
                  />
                  <h3 className="text-base font-black text-slate-800 tracking-tight">
                    {user.name}
                  </h3>
                  <p className="text-xs text-slate-400 font-medium mb-3">
                    {user.email}
                  </p>
                  <span className="inline-flex items-center px-3 py-1 bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase rounded-full tracking-widest border border-indigo-100/50">
                    {user.role}
                  </span>
                </div>
                <div className="p-2 space-y-1">
                  <button className="flex items-center gap-3 px-4 py-3 text-sm text-slate-600 hover:bg-slate-50 hover:text-indigo-600 rounded-xl w-full text-left transition-all font-bold">
                    <HiUser size={18} /> Mi Perfil
                  </button>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-4 py-3 text-sm text-rose-600 hover:bg-rose-50 rounded-xl w-full text-left transition-all font-black"
                  >
                    <HiLogout size={18} /> Cerrar Sesión
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
