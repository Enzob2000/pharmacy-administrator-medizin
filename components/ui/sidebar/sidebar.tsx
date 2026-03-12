"use client";
import { useState, useMemo } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { HiX, HiOutlineLogout, HiChevronRight } from "react-icons/hi";
// Importamos ambos sets de constantes
import { MENU_ITEMS as GESTION_ITEMS } from "./menuConstants";
import { MENU_ITEMS_CONTABLE } from "./menuConstansContable";
import { useAuthStore } from "@/store/useAuthStore";
import { signOut } from "next-auth/react";
// Importamos el store del toggle
import { useViewStore } from "@/store/useViewStore";
import { clearAllStores } from "@/lib/clearAllStores";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { usePermissions } from "@/hooks/usePermissions";

interface SidebarProps {
  setActiveSection: () => void;
  closeSidebar: () => void;
}

// Interfaz para asegurar que TypeScript reconozca isHeader
export interface MenuItem {
  name: string;
  icon?: React.ReactElement;
  href: string;
  children?: MenuItem[];
  isHeader?: boolean;
}

export default function Sidebar({
  setActiveSection,
  closeSidebar,
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  // 1. Consumimos el estado global del toggle
  const { view } = useViewStore();

  // 2. Determinamos qué menú mostrar basado en el estado (Gestion o Contable/Administrativo/Seniat)
  const { canManageUsers } = usePermissions();

  const currentMenuItems = useMemo(() => {
    const baseItems = (
      view === "OPERATIVA" ? GESTION_ITEMS : MENU_ITEMS_CONTABLE
    ) as MenuItem[];

    // Filtrado por permisos
    return baseItems.filter((item) => {
      // Solo Admin puede ver "Usuarios"
      if (item.name === "Usuarios" && !canManageUsers) {
        return false;
      }
      return true;
    });
  }, [view, canManageUsers]);

  const [expandedItem, setExpandedItem] = useState<string | null>(() => {
    const activeParent = currentMenuItems.find((item) =>
      item.children?.some((child) => child.href === pathname),
    );
    return activeParent ? activeParent.name : null;
  });

  const handleParentClick = (item: MenuItem) => {
    const hasChildren = item.children && item.children.length > 0;

    if (hasChildren) {
      setExpandedItem(expandedItem === item.name ? null : item.name);
    } else {
      setExpandedItem(null);
      router.push(item.href);
      setActiveSection();
    }
  };

  const itemClass =
    "relative flex items-center px-7 py-5 transition-all text-base md:text-md w-full text-start font-semibold cursor-pointer hover:bg-gray-50 gap-5";

  return (
    <div className="flex flex-col w-64 h-screen bg-white border-r border-gray-100 font-sans relative">
      {/* Boton para el cerrar el sidebar en movil */}
      <button
        onClick={closeSidebar}
        className="lg:hidden absolute top-2 right-2 p-2 rounded-full text-gray-400 hover:bg-gray-100 transition-all"
      >
        <HiX size={22} />
      </button>

      {/* Logo */}
      <div className="px-10 pt-10 pb-5 md:py-6 flex space-x-8">
        <img src="/Logo.svg" alt="Medizin" />
      </div>

      {/* Navegación Principal */}
      <nav
        key={view}
        className="flex-1 overflow-y-auto pt-0 scrollbar-hide animate-in fade-in duration-300"
      >
        {currentMenuItems.map((item) => {
          const hasChildren = item.children && item.children.length > 0;
          const isParentActive =
            pathname === item.href ||
            item.children?.some((c) => c.href === pathname);
          const isExpanded = expandedItem === item.name;

          return (
            <div key={item.name} className="flex flex-col">
              <button
                onClick={() => handleParentClick(item)}
                className={`${itemClass} ${
                  isParentActive ? "text-primary" : "text-gray-700"
                }`}
              >
                {/* Indicador lateral de item activo */}
                {isParentActive && (
                  <div className="absolute left-0 top-0 w-2 h-full bg-primary rounded-r-full" />
                )}
                <span className="transition-transform scale-110">
                  {item.icon}
                </span>
                <span className="flex-1">{item.name}</span>
                {hasChildren && (
                  <HiChevronRight
                    className={`transition-all duration-500 ease-out ${isExpanded ? "rotate-90" : "rotate-0"}`}
                    size={20}
                  />
                )}
              </button>

              {/* Contenedor de Submenú */}
              <div
                className={`overflow-hidden transition-all duration-500 ease-out ${
                  isExpanded
                    ? "max-h-[1000px] opacity-100"
                    : "max-h-0 opacity-0"
                }`}
              >
                <div
                  className={`${
                    view !== "OPERATIVA"
                      ? "bg-gray-50/40 pb-1 border-l-2 border-gray-100 ml-9 my-1" // Estilo compacto para Contabilidad/Admin/Seniat
                      : "bg-gray-50/50 pb-2" // Estilo original para Gestión
                  }`}
                >
                  {item.children?.map((child) => {
                    const isChildActive = pathname === child.href;

                    if (child.isHeader) {
                      return (
                        <div
                          key={child.name}
                          className="px-10 py-3 mt-4 text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100/50"
                        >
                          {child.name}
                        </div>
                      );
                    }

                    return (
                      <Link key={child.name} href={child.href} passHref>
                        <button
                          onClick={() => {
                            setActiveSection();
                            if (window.innerWidth < 1024) closeSidebar();
                          }}
                          className={`relative flex items-center w-full text-left transition-all duration-200 cursor-pointer ${
                            view !== "OPERATIVA"
                              ? `pl-4 py-2 gap-3 ${isChildActive ? "text-primary font-bold" : "text-slate-500 hover:text-slate-900"}`
                              : `pl-10 py-4 gap-5 font-semibold text-base md:text-md ${isChildActive ? "text-primary bg-primary/5" : "text-gray-700 hover:bg-gray-100/50 hover:text-gray-900"}`
                          }`}
                        >
                          {/* Elemento Visual Izquierdo: Punto para Contabilidad/Admin/Seniat, Icono para Gestión */}
                          {view !== "OPERATIVA" ? (
                            <div
                              className={`w-1 h-1 rounded-full transition-all ${
                                isChildActive
                                  ? "bg-primary scale-125 shadow-[0_0_5px_rgba(var(--primary-rgb),0.5)]"
                                  : "bg-slate-600"
                              }`}
                            />
                          ) : (
                            <span
                              className={`${isChildActive ? "text-primary" : "text-gray-400"}`}
                            >
                              {child.icon}
                            </span>
                          )}

                          <span
                            className={`${view !== "OPERATIVA" ? "text-[13px] leading-tight" : ""}`}
                          >
                            {child.name}
                          </span>
                        </button>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </nav>

      {/* Footer del Sidebar */}
      <div className="p-10 border-t border-gray-50">
        <button
          onClick={() => {
            clearAllStores();
            signOut({ callbackUrl: "/" });
          }}
          className="flex items-center text-gray-500 hover:text-red-600 transition-colors group w-full font-medium gap-5 cursor-pointer"
        >
          <div className="p-2 rounded-lg bg-gray-50 group-hover:bg-red-50 transition-colors">
            <HiOutlineLogout size={20} />
          </div>
          <span>Cerrar sesión</span>
        </button>
      </div>
    </div>
  );
}
