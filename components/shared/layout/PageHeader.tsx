"use client";

import React, { ReactNode } from "react";
import { cn } from "@/lib/utils";

import { useViewStore } from "@/store/useViewStore";
import { usePermissions } from "@/hooks/usePermissions";

interface PageHeaderProps {
  title: string;
  pharmacyName?: string;
  children?: ReactNode; // For action buttons
  className?: string;
}

export function PageHeader({
  title,
  pharmacyName,
  children,
  className,
}: PageHeaderProps) {
  const { view } = useViewStore();
  const { isReadOnly } = usePermissions();

  // Determinamos si se deben mostrar las acciones (solo en GESTION y ADMINISTRATIVO)
  // Pero si es solo lectura por permiso contable, ocultamos.
  const showActions =
    (view === "OPERATIVA" ||
      view === "ADMINISTRATIVO" ||
      view === "CONTABLE") &&
    !isReadOnly;

  return (
    <div
      className={cn(
        "flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12",
        className,
      )}
    >
      <div className="flex flex-col gap-2 md:gap-3 animate-in slide-in-from-left duration-700">
        <div className="flex flex-col">
          <h2 className="text-2xl md:text-5xl font-black text-gray-800 tracking-tighter leading-tight md:leading-[1.1] drop-shadow-sm">
            {title}
          </h2>
          <div className="flex items-center gap-2 md:gap-3 mt-2 md:mt-4 group">
            <div className="h-[2px] md:h-[3px] w-8 md:w-12 bg-gradient-to-r from-[#0061FF] to-[#60EFFF] rounded-full group-hover:w-24 transition-all duration-500 ease-out" />
            <div className="flex flex-col">
              <span className="text-[8px] md:text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] leading-none mb-0.5 md:mb-1">
                Farmacia Actual
              </span>
              <p className="text-xs md:text-base font-bold text-[#0061FF] uppercase tracking-wider">
                {pharmacyName || "Sin farmacia seleccionada"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {children && showActions && (
        <div className="w-full md:w-auto flex items-center gap-3 animate-in fade-in slide-in-from-right duration-1000 delay-200">
          {children}
        </div>
      )}
    </div>
  );
}
