"use client";

import React, { useState } from "react";
import { HiSearch, HiOfficeBuilding, HiX } from "react-icons/hi";
import { useNegocioStore } from "@/store/useNegocioStore";
import { motion, AnimatePresence } from "framer-motion";

interface SelectorNegocioModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SelectorNegocioModal({
  isOpen,
  onClose,
}: SelectorNegocioModalProps) {
  const { negocios, selectedNegocio, setSelectedNegocio } = useNegocioStore();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredNegocios = negocios.filter((n) =>
    (n.name || "").toLowerCase().includes(searchQuery.toLowerCase()),
  );

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        {/* Overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
        />

        {/* Modal Content */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-[440px] bg-white rounded-[2.5rem] shadow-[0_25px_70px_rgba(0,0,0,0.4)] overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-8 pt-8 pb-6">
            <div>
              <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mb-1">
                Seleccionar
              </p>
              <h3 className="text-2xl font-black text-slate-800">
                Negocio Receptor
              </h3>
            </div>
            <button
              onClick={onClose}
              className="size-10 flex items-center justify-center bg-slate-100 text-slate-500 rounded-2xl hover:bg-slate-200 transition-colors active:scale-90"
            >
              <HiX size={20} />
            </button>
          </div>

          {/* Search bar */}
          <div className="px-8 pb-4">
            <div className="relative group">
              <HiSearch
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors"
                size={20}
              />
              <input
                type="text"
                placeholder="Buscar por nombre o sucursal..."
                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary/30 transition-all placeholder:text-slate-400"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
            </div>
          </div>

          {/* List area */}
          <div className="max-h-[360px] overflow-y-auto px-4 pb-6 space-y-1 scrollbar-hide">
            {filteredNegocios.length > 0 ? (
              filteredNegocios.map((negocio) => (
                <button
                  key={negocio.id}
                  onClick={() => {
                    setSelectedNegocio(negocio);
                    onClose();
                    setSearchQuery("");
                  }}
                  className={`
                    w-full flex items-center justify-between px-5 py-4 rounded-[1.5rem] transition-all group
                    ${
                      selectedNegocio?.id === negocio.id
                        ? "bg-primary text-white shadow-lg shadow-primary/20"
                        : "text-slate-700 hover:bg-slate-50 hover:px-6"
                    }
                  `}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`
                        size-10 rounded-xl flex items-center justify-center transition-colors
                        ${
                          selectedNegocio?.id === negocio.id
                            ? "bg-white/20"
                            : "bg-slate-100 group-hover:bg-primary/10 text-slate-400 group-hover:text-primary"
                        }
                      `}
                    >
                      <HiOfficeBuilding size={20} />
                    </div>
                    <div className="text-left">
                      <span className="block text-sm font-black truncate">
                        {negocio.name}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase tracking-widest ${
                          selectedNegocio?.id === negocio.id
                            ? "text-white/60"
                            : "text-slate-400"
                        }`}
                      >
                        {negocio.id.split(":")[1] || "Activo"}
                      </span>
                    </div>
                  </div>

                  {selectedNegocio?.id === negocio.id && (
                    <div className="size-2 rounded-full bg-white animate-pulse" />
                  )}
                </button>
              ))
            ) : (
              <div className="py-20 flex flex-col items-center justify-center text-slate-400 bg-slate-50/50 rounded-3xl mx-4">
                <HiSearch size={40} className="mb-4 opacity-20" />
                <p className="text-sm font-bold italic">
                  No se encontraron negocios
                </p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-6 bg-slate-50/50 border-t border-slate-100 mt-auto">
            <p className="text-[9px] font-bold text-slate-400 uppercase text-center tracking-widest">
              Seleccione un negocio para cambiar el contexto contable
            </p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
