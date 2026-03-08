"use client";

import { MultiStepModal } from "@/components/shared/modals/MultiStepModal";
import { FormInput, FormSelect } from "@/components/shared/modals/FormInput";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import {
  useCrearAgenteForm,
  PHONE_PREFIXES,
} from "@/features/general/agentes/hooks/useCrearAgenteForm";

const PERMISSIONS = [
  "Panel de Control",
  "Caja de ventas",
  "Mensajes",
  "Ordenes marketplace",
  "Registro de ordenes",
  "Productos en stock",
  "Medicamentos controlados",
  "Estadisticas",
  "Reportes",
  "Promociones",
];

export function CrearAgenteModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const {
    step,
    setStep,
    formData,
    setFormData,
    pharmacyOptions,
    isPending,
    handleContinue,
    notification,
    setNotification,
    togglePermission,
    handlePhoneBodyChange,
  } = useCrearAgenteForm(isOpen, onClose);

  return (
    <>
      <MultiStepModal
        isOpen={isOpen}
        onClose={onClose}
        title={`Añadir Agente - Paso ${step} de 2`}
        currentStep={step}
        totalSteps={2}
        onBack={() => setStep(step - 1)}
        onContinue={handleContinue}
        continueLabel={step === 2 ? "Guardar" : "Continuar"}
        backLabel="Atrás"
        isSubmitting={isPending}
      >
        <div className="space-y-8 animate-in fade-in duration-300">
          <h3 className="text-xl font-bold text-blue-600">
            Características del Agente
          </h3>

          {/* PASO 1: DATOS Y PERMISOS */}
          {step === 1 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-4">
                <FormInput
                  label="Nombre del Agente"
                  placeholder="Pepe"
                  value={formData.nombreAgente}
                  onChange={(v) =>
                    setFormData({ ...formData, nombreAgente: v })
                  }
                />
                <FormInput
                  label="Email"
                  placeholder="ejemplo@correo.com"
                  type="email"
                  value={formData.email}
                  onChange={(v) => setFormData({ ...formData, email: v })}
                />
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-bold text-gray-700">
                    Teléfono <span className="text-red-500">*</span>
                  </label>
                  <div className="flex gap-2">
                    <div className="w-32">
                      <FormSelect
                        label=""
                        value={formData.phonePrefix}
                        onChange={(v) =>
                          setFormData({ ...formData, phonePrefix: v })
                        }
                        options={PHONE_PREFIXES.map((p) => ({
                          label: p,
                          value: p,
                        }))}
                      />
                    </div>
                    <div className="flex-1">
                      <FormInput
                        label=""
                        placeholder="1234567"
                        value={formData.phoneBody}
                        onChange={handlePhoneBodyChange}
                        hint="Mínimo 7 dígitos"
                      />
                    </div>
                  </div>
                </div>
                <FormSelect
                  label="Asignar Farmacia"
                  value={formData.id_pharmacy}
                  onChange={(v) => setFormData({ ...formData, id_pharmacy: v })}
                  options={[
                    { label: "Seleccione una farmacia...", value: "" },
                    ...pharmacyOptions,
                  ]}
                />
                <FormInput
                  label="Registro Sanitario"
                  placeholder="Nro. Registro"
                  value={formData.sanitary_registration_number}
                  onChange={(v) =>
                    setFormData({
                      ...formData,
                      sanitary_registration_number: v,
                    })
                  }
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormInput
                    label="Registro MPP"
                    placeholder="MPP..."
                    value={formData.mpp_registration}
                    onChange={(v) =>
                      setFormData({ ...formData, mpp_registration: v })
                    }
                  />
                  <FormInput
                    label="Fecha de Nacimiento"
                    type="date"
                    value={formData.birth_date}
                    onChange={(v) =>
                      setFormData({ ...formData, birth_date: v })
                    }
                  />
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-sm font-bold text-gray-700">
                  Asignar Cargos <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-1 gap-2 bg-gray-50 p-4 rounded-2xl border border-gray-100 max-h-[350px] overflow-y-auto">
                  {PERMISSIONS.map((perm) => (
                    <div
                      key={perm}
                      className="flex items-center gap-3 p-2 hover:bg-white rounded-lg transition-colors"
                    >
                      <input
                        type="checkbox"
                        id={perm}
                        checked={formData.permissions.includes(perm)}
                        onChange={() => togglePermission(perm)}
                        className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <label
                        htmlFor={perm}
                        className="text-sm text-gray-600 font-medium cursor-pointer flex-grow"
                      >
                        {perm}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* PASO 2: CREDENCIALES */}
          {step === 2 && (
            <div className="max-w-xl space-y-6">
              <FormInput
                label="Nombre de usuario"
                placeholder="Escribe aquí"
                value={formData.username}
                onChange={(v) => setFormData({ ...formData, username: v })}
              />
              <FormInput
                label="Contraseña"
                type="password"
                placeholder="Contraseña"
                value={formData.password}
                onChange={(v) => setFormData({ ...formData, password: v })}
              />
              <FormInput
                label="Confirmar Contraseña"
                type="password"
                placeholder="Confirmar Contraseña"
                value={formData.confirmPassword}
                onChange={(v) =>
                  setFormData({ ...formData, confirmPassword: v })
                }
              />
            </div>
          )}
        </div>
      </MultiStepModal>

      <NotificationDialog
        isOpen={notification.show}
        type={notification.type}
        title={notification.title}
        message={notification.message}
        onClose={() => {
          setNotification((prev) => ({ ...prev, show: false }));
          if (notification.type === "success") {
            onClose();
          }
        }}
      />
    </>
  );
}
