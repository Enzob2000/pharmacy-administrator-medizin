"use client";

import { ReactNode, useState, useRef, useEffect, useMemo } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import {
  RiArrowDownSLine,
  RiCheckLine,
  RiCloseLine,
  RiSearchLine,
} from "react-icons/ri";

interface FormInputProps {
  label: string;
  placeholder?: string;
  type?: string;
  required?: boolean;
  value: string;
  onChange: (val: string) => void;
  icon?: ReactNode;
  hint?: string;
  className?: string;
}

export function FormInput({
  label,
  placeholder,
  type = "text",
  required = false,
  value,
  onChange,
  icon,
  hint,
  className = "",
}: FormInputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";

  return (
    <div className={`group flex flex-col gap-2 ${className}`}>
      <label className="text-sm font-bold text-gray-700 flex items-center gap-1 ml-1">
        {label}
        {required && <span className="text-red-500">*</span>}
      </label>

      <div className="relative">
        {icon && (
          <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400 group-focus-within:text-blue-600 transition-colors">
            {icon}
          </span>
        )}

        <input
          type={isPassword ? (showPassword ? "text" : "password") : type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          className={`w-full rounded-2xl border-2 border-transparent bg-gray-100/80 py-4 ${
            icon ? "pl-12" : "pl-6"
          } pr-12 text-gray-900 placeholder-gray-500 font-medium focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all`}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 flex items-center pr-5 text-gray-400 hover:text-blue-600 transition-colors"
          >
            {showPassword ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
          </button>
        )}
      </div>

      {hint && (
        <p className="text-[10px] text-gray-400 font-medium ml-1">{hint}</p>
      )}
    </div>
  );
}

export function FormSelect({
  label,
  options,
  required = false,
  value,
  onChange,
  className = "",
}: {
  label: string;
  options: { label: string; value: string }[];
  required?: boolean;
  value: string;
  onChange: (val: string) => void;
  className?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 0 });

  const filteredOptions = useMemo(() => {
    if (!searchTerm) return options;
    return options.filter((opt) =>
      opt.label.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [options, searchTerm]);

  useEffect(() => {
    const handleResize = () => {
      if (isOpen && containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setCoords({
          top: rect.bottom + 6 + window.scrollY,
          left: rect.left + window.scrollX,
          width: rect.width,
        });
      }
    };

    const handleClickOutside = (event: MouseEvent) => {
      const portalMenu = document.getElementById("form-select-portal-menu");
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node) &&
        portalMenu &&
        !portalMenu.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      handleResize();
      document.addEventListener("mousedown", handleClickOutside);
      window.addEventListener("resize", handleResize);
      window.addEventListener("scroll", handleResize, true);
      setTimeout(() => searchInputRef.current?.focus(), 100);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleResize, true);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) setSearchTerm("");
  }, [isOpen]);

  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <div
      className={`flex flex-col gap-2 relative ${className}`}
      ref={containerRef}
    >
      <label className="text-sm font-extrabold text-gray-700 flex items-center gap-1 ml-1">
        {label}
        {required && <span className="text-red-500">*</span>}
      </label>

      <div
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full rounded-2xl border-2 py-4 px-6 text-gray-900 font-bold transition-all cursor-pointer flex justify-between items-center
          ${isOpen ? "bg-white border-blue-600 ring-4 ring-blue-50 shadow-sm" : "bg-gray-100/80 border-transparent hover:bg-gray-200/60"}
        `}
      >
        <span
          className={!selectedOption?.value ? "text-gray-400" : "text-black"}
        >
          {selectedOption ? selectedOption.label : "Seleccione una opción..."}
        </span>
        <RiArrowDownSLine
          className={`transition-transform duration-300 ${isOpen ? "rotate-180 text-blue-600" : "text-gray-400"}`}
          size={22}
        />
      </div>

      {isOpen && (
        <Portal>
          <div
            id="form-select-portal-menu"
            style={{
              position: "absolute",
              top: coords.top,
              left: coords.left,
              width: coords.width,
              zIndex: 9999,
            }}
            className="bg-white border border-gray-100 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] animate-in fade-in zoom-in-95 duration-200 overflow-hidden"
          >
            <div className="p-3 border-b border-gray-50 bg-gray-50/50">
              <div className="relative flex items-center">
                <RiSearchLine
                  className="absolute left-4 text-black"
                  size={18}
                />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Buscar..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-xl py-2.5 pl-11 pr-10 text-sm font-bold text-black placeholder-gray-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm("")}
                    className="absolute right-3 p-1 hover:bg-gray-100 rounded-full text-black"
                  >
                    <RiCloseLine size={16} />
                  </button>
                )}
              </div>
            </div>

            <div className="max-h-60 overflow-y-auto p-2 custom-scrollbar">
              {filteredOptions.length > 0 ? (
                filteredOptions.map((opt, index) => (
                  <div
                    key={`${opt.value}-${index}`}
                    onClick={() => {
                      onChange(opt.value);
                      setIsOpen(false);
                    }}
                    className={`flex items-center justify-between px-4 py-3 text-sm font-bold rounded-xl transition-all cursor-pointer mb-1
                      ${
                        value === opt.value
                          ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                          : "text-black hover:bg-blue-50 hover:text-blue-600"
                      }
                    `}
                  >
                    <span>{opt.label}</span>
                    {value === opt.value && <RiCheckLine size={18} />}
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-black text-sm font-bold">
                  No se encontraron resultados
                </div>
              )}
            </div>
          </div>
        </Portal>
      )}

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #3b82f6;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #2563eb;
        }
      `}</style>
    </div>
  );
}

import { createPortal } from "react-dom";

function Portal({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return createPortal(children, document.body);
}
