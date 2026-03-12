"use client";

import { useState } from "react";
import { MultiStepModal } from "@/components/shared/modals/MultiStepModal";
import { FormInput, FormSelect } from "@/components/shared/modals/FormInput";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { useApiMutation } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/store/useAuthStore";
import {
  HiOutlineBriefcase,
  HiOutlineCalculator,
  HiOutlineLibrary,
  HiOutlineShieldCheck,
} from "react-icons/hi";

const PHONE_PREFIXES = ["0412", "0424", "0414", "0416", "0426", "0212"];

export function CrearUsuarioModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [step, setStep] = useState(1);
  const profile = useAuthStore((s) => s.profile);

  const initialForm = {
    description: "",
    proprietary_name: "",
    cedula: "",
    rifSuffix: "",
    phonePrefix: "0412",
    telefonoBody: "",
    user: "",
    password: "",
    confirmPassword: "",
    permits: [] as string[],
  };

  const [formData, setFormData] = useState(initialForm);

  const [notification, setNotification] = useState<{
    show: boolean;
    type: "success" | "error";
    title: string;
    message: string;
  }>({
    show: false,
    type: "success",
    title: "",
    message: "",
  });

  const { mutate, isPending } = useApiMutation(
    "post",
    "/admin/PharmacyGroup/insertgroupsPharmacy",
  );

  const handleContinue = () => {
    const missingFields: string[] = [];

    if (step === 1) {
      if (!formData.proprietary_name) missingFields.push("Nombre");

      // Validación Cédula (Ej: 1M a 99M)
      const cedulaNum = parseInt(formData.cedula);
      if (isNaN(cedulaNum) || cedulaNum < 1000000 || cedulaNum > 99999999) {
        missingFields.push("Cédula válida (1M - 99M)");
      }

      if (!formData.rifSuffix) missingFields.push("Dígito verificador RIF");

      // Validación Teléfono (7 dígitos exactos)
      if (formData.telefonoBody.length !== 7) {
        missingFields.push("Teléfono (debe tener 7 dígitos)");
      }

      if (missingFields.length > 0) {
        setNotification({
          show: true,
          type: "error",
          title: "Datos incompletos",
          message: `Verifica: ${missingFields.join(", ")}`,
        });
        return;
      }
      setStep(2);
    } else {
      if (!formData.user || !formData.password)
        missingFields.push("Credenciales");
      if (formData.permits.length === 0)
        missingFields.push("Al menos un permiso");
      if (formData.password !== formData.confirmPassword)
        missingFields.push("Contraseñas no coinciden");

      if (missingFields.length > 0) {
        setNotification({
          show: true,
          type: "error",
          title: "Error en Paso 2",
          message: `Verifica: ${missingFields.join(", ")}`,
        });
        return;
      }

      const payload = {
        id: "",
        id_group: profile?.id_group,
        name_group: profile?.name_group || "Grupo Sin Nombre",
        permits: formData.permits,
        created_at: new Date().toISOString(),
        description: formData.description || "Usuario de gestión",
        proprietary: {
          id: formData.cedula,
          name: formData.proprietary_name,
          number: `+58${formData.phonePrefix.substring(1)}${formData.telefonoBody}`,
          rif: `J-${formData.cedula}-${formData.rifSuffix}`,
        },
        credentials: {
          user: formData.user,
          password: formData.password,
        },
      };

      mutate(
        { body: payload },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["usuarios-list"] });
            setNotification({
              show: true,
              type: "success",
              title: "¡Éxito!",
              message: "Usuario creado y configurado.",
            });
            // RESET COMPLETO
            setFormData(initialForm);
            setStep(1);
          },
          onError: (err: any) => {
            setNotification({
              show: true,
              type: "error",
              title: "Error de servidor",
              message:
                err.response?.data?.message || "No se pudo crear el usuario.",
            });
          },
        },
      );
    }
  };

  const permitOptions = [
    {
      id: "Gestion",
      name: "Gestión",
      icon: <HiOutlineBriefcase size={22} />,
      color: "text-blue-600",
      activeBg: "bg-blue-50 border-blue-500",
    },
    {
      id: "Administrativo",
      name: "Admin",
      icon: <HiOutlineCalculator size={22} />,
      color: "text-emerald-600",
      activeBg: "bg-emerald-50 border-emerald-500",
    },
    {
      id: "Contable",
      name: "Contable",
      icon: <HiOutlineLibrary size={22} />,
      color: "text-purple-600",
      activeBg: "bg-purple-50 border-purple-500",
    },
    {
      id: "Seniat",
      name: "Seniat",
      icon: <HiOutlineShieldCheck size={22} />,
      color: "text-orange-600",
      activeBg: "bg-orange-50 border-orange-500",
    },
  ];

  return (
    <>
      <MultiStepModal
        isOpen={isOpen}
        onClose={onClose}
        title="Crear Usuario de Gestión"
        currentStep={step}
        totalSteps={2}
        onBack={() => setStep(1)}
        onContinue={handleContinue}
        continueLabel={step === 1 ? "Continuar" : "Finalizar Registro"}
        isSubmitting={isPending}
      >
        {step === 1 ? (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Banner de Contexto */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-5 rounded-[22px] border border-blue-100/50 shadow-sm">
              <p className="text-[10px] text-blue-500 font-black uppercase tracking-widest mb-1">
                Grupo Regional Seleccionado
              </p>
              <p className="text-xl font-black text-blue-900">
                {profile?.name_group || "Sin nombre de grupo"}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6">
              {/* Nombre */}
              <FormInput
                label="Nombre del Responsable"
                placeholder="Ej: María Delgado"
                required
                value={formData.proprietary_name}
                onChange={(v) =>
                  setFormData({ ...formData, proprietary_name: v })
                }
              />

              {/* Cédula */}
              <FormInput
                label="Cédula de Identidad"
                placeholder="30678934"
                required
                value={formData.cedula}
                onChange={(v) =>
                  setFormData({
                    ...formData,
                    cedula: v.replace(/\D/g, "").slice(0, 8),
                  })
                }
                hint="Rango: 1,000,000 - 99,999,999"
              />

              {/* RIF Compuesto - Perfectamente alineado */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-bold text-slate-700 mt-2 ml-1">
                  RIF <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2">
                  <div className="flex-[3] h-[58px] flex items-center bg-slate-100 border-2 border-transparent rounded-2xl px-5 text-slate-500 font-bold tracking-widest shadow-inner">
                    J-{formData.cedula || "XXXXXXXX"}-
                  </div>
                  <div className="flex-1 -mt-2">
                    <FormInput
                      label={null as any}
                      placeholder="4"
                      value={formData.rifSuffix}
                      onChange={(v) =>
                        setFormData({
                          ...formData,
                          rifSuffix: v.replace(/\D/g, "").slice(0, 1),
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Teléfono Compuesto - Perfectamente alineado */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-bold text-slate-700 ml-1">
                  Teléfono de Contacto <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2">
                  <div className="w-[120px]">
                    <FormSelect
                      label={null as any}
                      value={formData.phonePrefix}
                      options={PHONE_PREFIXES.map((p) => ({
                        label: p,
                        value: p,
                      }))}
                      onChange={(v) =>
                        setFormData({ ...formData, phonePrefix: v })
                      }
                    />
                  </div>
                  <div className="flex-1">
                    <FormInput
                      label={null as any}
                      placeholder="3236273"
                      value={formData.telefonoBody}
                      onChange={(v) =>
                        setFormData({
                          ...formData,
                          telefonoBody: v.replace(/\D/g, "").slice(0, 7),
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            </div>

            <FormInput
              label="Nota o Descripción Interna"
              placeholder="Opcional: Detalle sobre el cargo o acceso..."
              value={formData.description}
              onChange={(v) => setFormData({ ...formData, description: v })}
            />
          </div>
        ) : (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
            {/* Selector de Permisos con mejor UI */}
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-slate-700 ml-1 uppercase tracking-tight">
                Permisos de Acceso{" "}
                <span className="text-blue-500">
                  ({formData.permits.length})
                </span>
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {permitOptions.map((opt) => {
                  const isActive = formData.permits.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          permits: isActive
                            ? prev.permits.filter((p) => p !== opt.id)
                            : [...prev.permits, opt.id],
                        }))
                      }
                      className={`p-4 rounded-[20px] border-2 transition-all duration-300 flex flex-col items-center gap-2 group ${
                        isActive
                          ? `${opt.activeBg} ${opt.color} border-current shadow-md scale-[1.02]`
                          : "bg-white border-slate-100 text-slate-400 grayscale hover:grayscale-0 hover:border-slate-200"
                      }`}
                    >
                      <div className={isActive ? "animate-bounce-short" : ""}>
                        {opt.icon}
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-tighter">
                        {opt.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <hr className="border-slate-100" />

            {/* Credenciales */}
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-700 ml-1 uppercase tracking-tight">
                Credenciales de Seguridad
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput
                  label="Usuario / Email"
                  required
                  placeholder="maria.admin"
                  value={formData.user}
                  onChange={(v) => setFormData({ ...formData, user: v })}
                />
                <div className="hidden md:block" />
                <FormInput
                  label="Contraseña"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(v) => setFormData({ ...formData, password: v })}
                />
                <FormInput
                  label="Confirmar Contraseña"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={(v) =>
                    setFormData({ ...formData, confirmPassword: v })
                  }
                />
              </div>
            </div>
          </div>
        )}
      </MultiStepModal>

      <NotificationDialog
        isOpen={notification.show}
        type={notification.type}
        title={notification.title}
        message={notification.message}
        onClose={() => {
          setNotification({ ...notification, show: false });
          if (notification.type === "success") onClose();
        }}
      />
    </>
  );
}
