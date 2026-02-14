"use client";

import { MultiStepModal } from "@/components/shared/modals/MultiStepModal";
import { FormInput, FormSelect } from "@/components/shared/modals/FormInput";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { useCrearAgenteForm } from "@/features/agentes/hooks/useCrearAgenteForm";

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
              <div className="space-y-6">
                <FormInput
                  label="Nombre del Agente"
                  placeholder="Pepe"
                  value={formData.nombreAgente}
                  onChange={(v) =>
                    setFormData({ ...formData, nombreAgente: v })
                  }
                />
                <FormSelect
                  label="Asignar Farmacia"
                  value={formData.id_pharmacy}
                  onChange={(v) => setFormData({ ...formData, id_pharmacy: v })}
                  options={[
                    { label: "Seleccione una farmacia...", value: "" },
                    ...pharmacyOptions,
                  ]}
                />
              </div>

              <div className="space-y-4">
                <label className="text-sm font-bold text-gray-700">
                  Asignar Cargos <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {PERMISSIONS.map((perm) => (
                    <div key={perm} className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        id={perm}
                        checked={formData.permissions.includes(perm)}
                        onChange={() => togglePermission(perm)}
                        className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <label
                        htmlFor={perm}
                        className="text-sm text-gray-600 font-medium cursor-pointer"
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
