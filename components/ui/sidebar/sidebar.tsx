"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  HiX,
  HiOutlineLogout,
  HiChevronRight,
  HiOutlineCog,
} from "react-icons/hi";
import { MENU_ITEMS } from "./menuConstants";
import { useAuthStore } from "@/store/useAuthStore";
import { signOut } from "next-auth/react";

interface SidebarProps {
  setActiveSection: () => void;
  closeSidebar: () => void;
}

export default function Sidebar({
  setActiveSection,
  closeSidebar,
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { clearAuth } = useAuthStore();

  const handleLogout = async () => {
    localStorage.removeItem("startedSession");
    clearAuth();
    await signOut({ redirect: false });
    window.location.href = "/";
  };

  const handleConfig = () => {
    router.push("/configuracion");
    setActiveSection();
    if (window.innerWidth < 1024) closeSidebar();
  };

  const [expandedItem, setExpandedItem] = useState<string | null>(() => {
    const activeParent = MENU_ITEMS.find((item) =>
      item.children?.some((child) => child.href === pathname),
    );
    return activeParent ? activeParent.name : null;
  });

  const handleParentClick = (item: any) => {
    const hasChildren = item.children && item.children.length > 0;

    if (hasChildren) {
      if (expandedItem === item.name) {
        setExpandedItem(null);
      } else {
        setExpandedItem(item.name);
      }
    } else {
      setExpandedItem(null);
      router.push(item.href);
      setActiveSection();
    }
  };

  const itemClass =
    "relative flex items-center px-7 py-5 transition-all text-base md:text-md w-full text-start  font-semibold cursor-pointer hover:bg-gray-50 gap-5";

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

      <nav className="flex-1 overflow-y-auto pt-0 scrollbar-hide">
        {MENU_ITEMS.map((item) => {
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
                {/* Indicador de item activo */}
                {isParentActive && (
                  <div className="absolute left-0 top-0  w-2 h-full bg-primary rounded-r-full" />
                )}
                <span className={`transition-transform scale-110`}>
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

              {/* Submenu con transicion suave */}
              <div
                className={`overflow-hidden transition-all duration-500 ease-out ${
                  isExpanded ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
                }`}
              >
                <div className="bg-gray-50/50 pb-2">
                  {item.children?.map((child, index) => {
                    const isChildActive = pathname === child.href;

                    if (child.isHeader) {
                      return (
                        <div
                          key={`header-${index}`}
                          className="px-10 py-4 text-sm font-bold text-gray-500 uppercase tracking-wider"
                        >
                          {child.name}
                        </div>
                      );
                    }

                    return (
                      <Link
                        key={`${child.name}-${index}`}
                        href={child.href}
                        passHref
                      >
                        <button
                          onClick={() => {
                            setActiveSection();
                            if (window.innerWidth < 1024) closeSidebar();
                          }}
                          className={`relative flex items-center pl-10 py-4 w-full text-left transition-all duration-200 cursor-pointer gap-5 font-semibold text-base md:text-md hover:bg-gray-100 ${
                            isChildActive
                              ? "text-primary"
                              : "text-gray-700 hover:text-gray-600"
                          }`}
                        >
                          <span className="scale-100">{child.icon}</span>
                          <span>{child.name}</span>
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

      <div className="p-6 border-t border-gray-50 flex flex-col gap-2">
        <button
          onClick={handleConfig}
          className="flex items-center text-gray-700 hover:text-primary transition-all w-full font-semibold gap-4 px-4 py-3 rounded-xl hover:bg-gray-50 cursor-pointer group"
        >
          <div className="p-2 rounded-lg bg-gray-50 group-hover:bg-blue-50 transition-colors">
            <HiOutlineCog size={22} className="group-hover:text-primary" />
          </div>
          <span className="flex-1">Configuración</span>
        </button>

        <button
          onClick={handleLogout}
          className="flex items-center text-rose-600 hover:text-rose-700 transition-all w-full font-semibold gap-4 px-4 py-3 rounded-xl hover:bg-rose-50 cursor-pointer group"
        >
          <div className="p-2 rounded-lg bg-rose-50 group-hover:bg-rose-100 transition-colors">
            <HiOutlineLogout size={22} />
          </div>
          <span>Cerrar sesión</span>
        </button>
      </div>
    </div>
  );
}
