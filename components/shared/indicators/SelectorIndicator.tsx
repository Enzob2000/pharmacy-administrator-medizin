"use client";

import React from "react";
import { RiBaseStationLine } from "react-icons/ri";

interface negocioIndicatorProps {
  name?: string;
  className?: string;
  onClick?: () => void;
}

/**
 * Componente premium para visualizar la farmacia activa.
 * Diseño consistente con efectos de glassmorphism y micro-animaciones.
 */
export function NegocioIndicator({
  name,
  className,
  onClick,
}: negocioIndicatorProps) {
  return (
    <div
      onClick={onClick}
      className={`
        bg-white/40 backdrop-blur-md border border-white/60 
        p-4 md:p-5 rounded-3xl shadow-[0_8px_32px_rgba(0,0,0,0.04)] 
        flex items-center gap-4 group transition-all duration-500
        hover:shadow-primary/20 hover:border-primary/20 hover:-translate-y-1
        ${onClick ? "cursor-pointer active:scale-95" : ""}
        ${className}
      `}
    >
      <div className="size-11 md:size-13 bg-gradient-to-br from-primary to-primary-hover rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary/20 relative overflow-hidden">
        <RiBaseStationLine
          size={24}
          className="relative z-10 group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
      </div>

      <div className="flex flex-col">
        <p className="text-[10px] text-primary font-black uppercase tracking-[0.2em] mb-1 leading-none">
          Negocio Receptor
        </p>
        <p className="text-sm md:text-base font-bold text-gray-800 tracking-tight">
          {name || "Sin selección activa"}
        </p>
      </div>

      {/* Indicador de estado online/activo */}
      <div className="ml-auto relative flex size-2.5">
        <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
        <span className="relative inline-flex rounded-full size-2.5 bg-emerald-500"></span>
      </div>
    </div>
  );
}
