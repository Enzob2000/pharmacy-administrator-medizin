"use client";

import { useState } from "react";
import { MultiStepModal } from "@/components/shared/modals/MultiStepModal";
import { FormInput } from "@/components/shared/modals/FormInput";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { useApiMutation } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";

export function CrearGrupoModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [step, setStep] = useState(1);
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

  const [formData, setFormData] = useState({
    nombreGrupo: "",
    descripcion: "",
    nombrePropietario: "",
    fechaNacimiento: "",
    cedula: "",
    telefono: "",
    rif: "",
    usuarioEmail: "",
    password: "",
    confirmPassword: "",
  });

  const { mutate, isPending } = useApiMutation(
    "post",
    "/admin/PharmacyGroup/insertgroupsPharmacy",
  );

  const handleContinue = () => {
    if (step === 1) {
      if (
        !formData.nombreGrupo ||
        !formData.nombrePropietario ||
        !formData.cedula ||
        !formData.telefono ||
        !formData.rif
      ) {
        alert("Por favor rellena todos los campos obligatorios");
        return;
      }
      setStep(2);
    } else {
      const createdAt = new Date().toISOString();

      const payload = {
        id: crypto.randomUUID(),
        name_group: formData.nombreGrupo,
        created_at: createdAt,
        description: formData.descripcion || "Sin descripción",
        proprietary: {
          id: formData.cedula,
          name: formData.nombrePropietario,
          number: formData.telefono,
          rif: formData.rif.toUpperCase().startsWith("J-")
            ? formData.rif.toUpperCase()
            : `J-${formData.rif.toUpperCase()}`,
        },
        pharmacies: [],
        credentials: {
          user: formData.usuarioEmail,
          password: formData.password,
        },
      };

      mutate(
        { body: payload },
        {
          onSuccess: () => {
            // Refresh de la lista de grupos
            queryClient.invalidateQueries({ queryKey: ["grupos"] });

            setNotification({
              show: true,
              type: "success",
              title: "¡Éxito!",
              message: "El grupo ha sido creado correctamente.",
            });

            // Limpiar formulario al tener éxito
            setFormData({
              nombreGrupo: "",
              descripcion: "",
              nombrePropietario: "",
              fechaNacimiento: "",
              cedula: "",
              telefono: "",
              rif: "",
              usuarioEmail: "",
              password: "",
              confirmPassword: "",
            });
            setStep(1);
          },
          onError: (err: any) => {
            console.error("[GROUP ERROR]:", err.response?.data);

            const serverMsg =
              err.response?.data?.message ||
              err.response?.data?.error ||
              err.message ||
              "No se pudo crear el grupo.";

            setNotification({
              show: true,
              type: "error",
              title: "Error de Servidor",
              message: `Detalle: ${serverMsg}`,
            });
          },
        },
      );
    }
  };

  const passChecks = {
    length: formData.password.length >= 6,
    uppercase: /[A-Z]/.test(formData.password),
    lowercase: /[a-z]/.test(formData.password),
    number: /[0-9]/.test(formData.password),
    match:
      formData.password === formData.confirmPassword &&
      formData.password !== "",
  };

  return (
    <>
      <MultiStepModal
        isOpen={isOpen}
        onClose={onClose}
        title="Crear Grupo Regional"
        currentStep={step}
        totalSteps={2}
        onBack={() => setStep(1)}
        onContinue={handleContinue}
        continueLabel={step === 1 ? "Siguiente" : "Confirmar Registro"}
        isSubmitting={isPending}
      >
        {step === 1 ? (
          <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
              <h3 className="text-xl font-bold text-blue-600 mb-6 font-main">
                Datos del grupo
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormInput
                  label="Nombre del grupo"
                  required
                  placeholder="Ej: Grupo Farmacéutico Regional"
                  value={formData.nombreGrupo}
                  onChange={(v) => setFormData({ ...formData, nombreGrupo: v })}
                />
                <FormInput
                  label="Descripción"
                  placeholder="Breve descripción del grupo..."
                  value={formData.descripcion}
                  onChange={(v) => setFormData({ ...formData, descripcion: v })}
                />
              </div>
            </div>

            <div>
              <h3 className="text-xl font-bold text-blue-600 mb-6 font-main">
                Datos del propietario
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormInput
                  label="Nombre completo"
                  required
                  placeholder="Ej: Juan Pérez"
                  value={formData.nombrePropietario}
                  onChange={(v) =>
                    setFormData({ ...formData, nombrePropietario: v })
                  }
                />
                <FormInput
                  label="Cédula"
                  required
                  placeholder="Ej: V-12345678"
                  value={formData.cedula}
                  onChange={(v) => setFormData({ ...formData, cedula: v })}
                />
                <FormInput
                  label="Teléfono"
                  required
                  placeholder="Ej: 0412-1234567"
                  value={formData.telefono}
                  onChange={(v) => setFormData({ ...formData, telefono: v })}
                />
                <FormInput
                  label="RIF"
                  required
                  placeholder="Ej: J-12345678-9"
                  value={formData.rif}
                  onChange={(v) => setFormData({ ...formData, rif: v })}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col md:flex-row gap-12 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="flex-1 space-y-8">
              <h3 className="text-xl font-bold text-blue-600 mb-2 font-main">
                Credenciales de Acceso
              </h3>
              <FormInput
                label="Usuario o correo"
                required
                placeholder="Ej: admin@grupo.com"
                value={formData.usuarioEmail}
                onChange={(v) => setFormData({ ...formData, usuarioEmail: v })}
              />
              <FormInput
                label="Contraseña"
                type="password"
                required
                placeholder="••••••••"
                value={formData.password}
                onChange={(v) => setFormData({ ...formData, password: v })}
              />
              <FormInput
                label="Confirmar contraseña"
                type="password"
                required
                placeholder="••••••••"
                value={formData.confirmPassword}
                onChange={(v) =>
                  setFormData({ ...formData, confirmPassword: v })
                }
              />
            </div>

            <div className="w-full md:w-80 pt-12 space-y-3">
              <CheckItem
                label="Mínimo 6 caracteres"
                active={passChecks.length}
              />
              <CheckItem label="Una mayúscula" active={passChecks.uppercase} />
              <CheckItem label="Una minúscula" active={passChecks.lowercase} />
              <CheckItem label="Un número" active={passChecks.number} />
              <CheckItem label="Coinciden" active={passChecks.match} />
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
          if (notification.type === "success") {
            onClose();
          }
        }}
      />
    </>
  );
}

function CheckItem({ label, active }: { label: string; active: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <div
        className={`size-3 rounded-full transition-colors ${active ? "bg-green-500" : "bg-gray-200"}`}
      />
      <span
        className={`text-[11px] font-bold ${active ? "text-gray-800" : "text-gray-400"}`}
      >
        {label}
      </span>
    </div>
  );
}
