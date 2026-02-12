"use client";

import { ReactNode } from "react";
import { RiArrowLeftLine, RiCloseLine } from "react-icons/ri";

interface MultiStepModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  currentStep: number;
  totalSteps: number;
  onBack?: () => void;
  onContinue: () => void;
  continueLabel?: string;
  backLabel?: string;
  cancelLabel?: string;
  children: ReactNode;
  isSubmitting?: boolean;
}

export function MultiStepModal({
  isOpen,
  onClose,
  title,
  currentStep,
  totalSteps,
  onBack,
  onContinue,
  continueLabel = "Continuar",
  backLabel = "Regresar",
  cancelLabel = "Cancelar",
  children,
  isSubmitting = false,
}: MultiStepModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-[2.5rem] w-full max-w-5xl shadow-2xl animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh] relative">
        {/* Header */}
        <div className="flex items-center justify-between p-8 shrink-0">
          <h2 className="text-2xl font-black text-blue-600 tracking-tight">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-gray-800"
          >
            <RiCloseLine size={28} />
          </button>
        </div>

        <div className="px-8 pb-10 flex-1 overflow-y-auto custom-scrollbar">
          {children}
        </div>

        {/* Acciones del Footer */}
        <div className="p-8 border-t border-gray-50 flex items-center gap-4 shrink-0">
          <button
            onClick={onContinue}
            disabled={isSubmitting}
            className="bg-blue-600 text-white px-10 py-4 rounded-2xl font-black text-sm shadow-xl shadow-blue-100 hover:bg-blue-700 active:scale-95 transition-all disabled:opacity-50"
          >
            {isSubmitting ? "Cargando..." : continueLabel}
          </button>

          {currentStep > 1 ? (
            <button
              onClick={onBack}
              className="bg-gray-200 text-gray-600 px-10 py-4 rounded-2xl font-black text-sm hover:bg-gray-300 active:scale-95 transition-all flex items-center gap-2"
            >
              <RiArrowLeftLine /> {backLabel}
            </button>
          ) : (
            <button
              onClick={onClose}
              className="bg-gray-100 text-gray-400 px-10 py-4 rounded-2xl font-black text-sm hover:bg-gray-200 hover:text-gray-600 active:scale-95 transition-all"
            >
              {cancelLabel}
            </button>
          )}

          {/* Indicador de Paso */}
          <div className="ml-auto flex gap-2">
            {Array.from({ length: totalSteps }).map((_, i) => (
              <div
                key={i}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i + 1 === currentStep ? "w-8 bg-blue-600" : "w-2 bg-gray-200"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #3b82f6;
        }
      `}</style>
    </div>
  );
}
