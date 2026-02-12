"use client";

import { MultiStepModal } from "@/components/shared/modals/MultiStepModal";
import { FormInput, FormSelect } from "@/components/shared/modals/FormInput";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import {
  RiMapPin2Line,
  RiBankLine,
  RiShieldKeyholeLine,
  RiFocus3Line,
  RiAddLine,
  RiDeleteBin6Line,
} from "react-icons/ri";
import { LuLoader } from "react-icons/lu";
import {
  useCrearFarmaciaForm,
  PHONE_PREFIXES,
} from "@/features/farmacias/hooks/useCrearFarmaciaForm";

export function CrearFarmaciaModal({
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
    handleNameChange,
    handleAccountHolderChange,
    handlePhoneBodyChange,
    handleRifBodyChange,
    handleRifTitularBodyChange,
    handleAccountPrefixChange,
    handleAccountBodyChange,
    handleMppsChange,
    handleHealthCodeChange,
    tokens,
    addTokenField,
    removeTokenField,
    updateTokenField,
    pagoMovil,
    addPagoMovil,
    removePagoMovil,
    updatePagoMovil,
    groupOptions,
    isPending,
    handleContinue,
    notification,
    setNotification,
    geoStatus,
    setGeoStatus,
    BANCOS_PAGO_MOVIL,
    formatRifForPagoMovil,
    buildRif,
  } = useCrearFarmaciaForm(isOpen, onClose);

  return (
    <>
      <MultiStepModal
        isOpen={isOpen}
        onClose={onClose}
        title="Configurar Nueva Farmacia"
        currentStep={step}
        totalSteps={6}
        onBack={() => setStep(step - 1)}
        onContinue={handleContinue}
        continueLabel={step === 6 ? "Finalizar y Guardar" : "Continuar"}
        isSubmitting={isPending}
      >
        <div className="space-y-8 animate-in fade-in duration-300">
          {/* PASO 1: BÁSICOS */}
          {step === 1 && (
            <div className="max-w-xl space-y-6">
              <h3 className="text-xl font-bold text-blue-600">
                Paso 1: Identificación
              </h3>
              <FormInput
                label="Nombre de la Farmacia"
                placeholder="Ej: Farmacia Central"
                value={formData.nombreFarmacia}
                onChange={handleNameChange}
              />
              <FormSelect
                label="Grupo de Farmacia"
                value={formData.idGrupo}
                onChange={(v) => setFormData({ ...formData, idGrupo: v })}
                options={[
                  { label: "Seleccione un grupo...", value: "" },
                  ...groupOptions,
                ]}
              />
            </div>
          )}

          {/* PASO 2: DOCUMENTACIÓN Y TELÉFONO */}
          {step === 2 && (
            <div className="max-w-xl space-y-6">
              <h3 className="text-xl font-bold text-blue-600">
                Paso 2: Documentación y Contacto
              </h3>

              {/* RIF Custom Input */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-bold text-gray-700 ml-1">
                  RIF de la Farmacia
                </label>
                <div className="flex items-center w-full rounded-2xl border-2 border-transparent bg-gray-100/80 overflow-hidden focus-within:bg-white focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-100 transition-all">
                  <div className="pl-4 pr-2 py-4 text-gray-500 font-bold bg-gray-200/50 border-r border-gray-200 select-none">
                    J-
                  </div>
                  <input
                    type="text"
                    value={formData.rifBody}
                    onChange={(e) => handleRifBodyChange(e.target.value)}
                    placeholder="123456789"
                    className="w-full bg-transparent py-4 px-4 text-gray-900 placeholder-gray-500 font-medium outline-none"
                  />
                </div>
                <p className="text-[10px] text-gray-400 font-medium ml-1">
                  Formato final: {buildRif(formData.rifBody)}
                </p>
              </div>

              {/* Sección de Teléfono */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-bold text-gray-700 ml-1">
                  Teléfono Móvil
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
                      hint="Máximo 7 dígitos"
                    />
                  </div>
                </div>
              </div>

              {/* Sección MPPS y Código Sanitario */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Input Custom MPPS */}
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-bold text-gray-700 ml-1">
                    MPPS
                  </label>
                  <div className="flex items-center w-full rounded-2xl border-2 border-transparent bg-gray-100/80 overflow-hidden focus-within:bg-white focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-100 transition-all">
                    <div className="pl-4 pr-2 py-4 text-gray-500 font-bold bg-gray-200/50 border-r border-gray-200 select-none">
                      MPPS-
                    </div>
                    <input
                      type="text"
                      value={formData.mppsSuffix}
                      onChange={(e) => handleMppsChange(e.target.value)}
                      placeholder="NUMERO"
                      className="w-full bg-transparent py-4 px-4 text-gray-900 placeholder-gray-500 font-medium outline-none"
                    />
                  </div>
                </div>

                {/* Input Custom HC */}
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-bold text-gray-700 ml-1">
                    Código Sanitario
                  </label>
                  <div className="flex items-center w-full rounded-2xl border-2 border-transparent bg-gray-100/80 overflow-hidden focus-within:bg-white focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-100 transition-all">
                    <div className="pl-4 pr-2 py-4 text-gray-500 font-bold bg-gray-200/50 border-r border-gray-200 select-none">
                      HC-
                    </div>
                    <input
                      type="text"
                      value={formData.codigoSanitarioSuffix}
                      onChange={(e) => handleHealthCodeChange(e.target.value)}
                      placeholder="NUMERO"
                      className="w-full bg-transparent py-4 px-4 text-gray-900 placeholder-gray-500 font-medium outline-none"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <FormSelect
                    label="Mes Aniversario"
                    value={formData.anniversary_month}
                    onChange={(v) =>
                      setFormData({ ...formData, anniversary_month: v })
                    }
                    options={Array.from({ length: 12 }, (_, i) => {
                      const m = (i + 1).toString().padStart(2, "0");
                      return { label: m, value: m };
                    })}
                  />
                </div>
              </div>
            </div>
          )}

          {/* PASO 3: UBICACIÓN */}
          {step === 3 && (
            <div className="max-w-xl space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-blue-600 flex items-center gap-2">
                  <RiMapPin2Line /> Paso 3: Ubicación
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    if (!navigator.geolocation) return setGeoStatus("error");
                    setGeoStatus("loading");
                    navigator.geolocation.getCurrentPosition(
                      (p) => {
                        setFormData({
                          ...formData,
                          latitud: p.coords.latitude.toFixed(6),
                          longitud: p.coords.longitude.toFixed(6),
                        });
                        setGeoStatus("success");
                      },
                      () => setGeoStatus("error"),
                    );
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-black"
                >
                  {geoStatus === "loading" ? (
                    <LuLoader className="animate-spin" />
                  ) : (
                    <RiFocus3Line size={18} />
                  )}{" "}
                  Ubicarme ahora
                </button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <FormInput
                  label="Latitud"
                  placeholder="Ej: 10.4806"
                  value={formData.latitud}
                  onChange={(v) => setFormData({ ...formData, latitud: v })}
                />
                <FormInput
                  label="Longitud"
                  placeholder="Ej: -66.9036"
                  value={formData.longitud}
                  onChange={(v) => setFormData({ ...formData, longitud: v })}
                />
              </div>
            </div>
          )}

          {/* PASO 4: MÉTODOS DE PAGO */}
          {step === 4 && (
            <div className="max-w-2xl space-y-6">
              <h3 className="text-xl font-bold text-blue-600 flex items-center gap-2">
                <RiBankLine /> Paso 4: Métodos de Pago
              </h3>
              <FormInput
                label="Titular de la Cuenta"
                placeholder="Ej: Farmacia Central CA"
                value={formData.titularCuenta}
                onChange={handleAccountHolderChange}
              />

              {/* Numero de Cuenta */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-bold text-gray-700 ml-1">
                  Número de Cuenta
                </label>
                <div className="flex gap-2">
                  <div className="w-28">
                    <FormInput
                      label=""
                      placeholder="0105"
                      value={formData.numeroCuentaPrefix}
                      onChange={handleAccountPrefixChange}
                      hint="4 dígitos"
                    />
                  </div>
                  <div className="flex-1">
                    <FormInput
                      label=""
                      placeholder="0000000000000000"
                      value={formData.numeroCuentaBody}
                      onChange={handleAccountBodyChange}
                      hint="16 dígitos restantes"
                    />
                  </div>
                </div>
              </div>

              {/* RIF Titular Split */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-bold text-gray-700 ml-1">
                  RIF/Cédula del Titular
                </label>
                <div className="flex items-center w-full rounded-2xl border-2 border-transparent bg-gray-100/80 overflow-hidden focus-within:bg-white focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-100 transition-all">
                  <div className="pl-4 pr-2 py-4 text-gray-500 font-bold bg-gray-200/50 border-r border-gray-200 select-none">
                    J-
                  </div>
                  <input
                    type="text"
                    value={formData.rifTitularBody}
                    onChange={(e) => handleRifTitularBodyChange(e.target.value)}
                    placeholder="123456789"
                    className="w-full bg-transparent py-4 px-4 text-gray-900 placeholder-gray-500 font-medium outline-none"
                  />
                </div>
                <p className="text-[10px] text-gray-400 font-medium ml-1">
                  Formato final: {buildRif(formData.rifTitularBody)}
                </p>
              </div>
            </div>
          )}

          {/* PASO 5: PAGO MOVIL */}
          {step === 5 && (
            <div className="max-w-3xl space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-blue-600 flex items-center gap-2">
                    <RiBankLine /> Paso 5: Configurar Pago Móvil
                  </h3>
                  <p className="text-[11px] text-gray-400 font-bold uppercase italic">
                    RIF Detectado:{" "}
                    {formatRifForPagoMovil(buildRif(formData.rifBody)) ||
                      "Pendiente"}
                  </p>
                </div>

                {pagoMovil.length < BANCOS_PAGO_MOVIL.length && (
                  <button
                    onClick={addPagoMovil}
                    className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold"
                  >
                    <RiAddLine /> Agregar Banco
                  </button>
                )}
              </div>

              <div className="space-y-4">
                {pagoMovil.map((pm, index) => (
                  <div
                    key={index}
                    className="flex flex-col md:flex-row items-end gap-3 p-5 bg-blue-50/50 rounded-3xl border border-blue-100/50"
                  >
                    <div className="w-full md:w-1/3">
                      <FormSelect
                        label="Banco"
                        value={pm.bank}
                        onChange={(v) => updatePagoMovil(index, "bank", v)}
                        options={BANCOS_PAGO_MOVIL.filter(
                          (opt) =>
                            opt.value === pm.bank ||
                            !pagoMovil.some((p) => p.bank === opt.value),
                        )}
                      />
                    </div>

                    <div className="flex-1 w-full">
                      <div className="flex flex-col gap-2">
                        <label className="text-sm font-bold text-gray-700 ml-1">
                          Teléfono Pago Móvil
                        </label>
                        <div className="flex gap-2">
                          <div className="w-28">
                            <FormSelect
                              label=""
                              value={pm.prefix || "0412"}
                              onChange={(v) =>
                                updatePagoMovil(index, "prefix", v)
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
                              value={pm.number}
                              onChange={(v) =>
                                updatePagoMovil(index, "number", v)
                              }
                              hint="Max 7"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {pagoMovil.length > 1 && (
                      <button
                        onClick={() => removePagoMovil(index)}
                        className="p-3.5 bg-red-100 text-red-600 rounded-2xl mb-1"
                      >
                        <RiDeleteBin6Line size={20} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PASO 6: TOKENS DINÁMICOS */}
          {step === 6 && (
            <div className="max-w-3xl space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-blue-600 flex items-center gap-2">
                    <RiShieldKeyholeLine /> Paso 6: Custodia de Tokens
                  </h3>
                  <p className="text-[11px] text-gray-400 font-bold uppercase italic">
                    Mínimo 1 entidad requerida
                  </p>
                </div>

                {tokens.length < 3 && (
                  <button
                    onClick={addTokenField}
                    className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold"
                  >
                    <RiAddLine /> Agregar otra
                  </button>
                )}
              </div>

              <div className="space-y-4">
                {tokens.map((t, index) => (
                  <div
                    key={index}
                    className="flex flex-col md:flex-row items-end gap-3 p-5 bg-blue-50/50 rounded-3xl border border-blue-100/50"
                  >
                    <div className="flex-1 w-full">
                      <FormSelect
                        label="Entidad"
                        value={t.entidad}
                        onChange={(v) => updateTokenField(index, "entidad", v)}
                        options={[
                          { label: "SMART", value: "SMART" },
                          { label: "BANCO PLAZA (0138)", value: "BANCO PLAZA" },
                          { label: "R4 (0169)", value: "R4" },
                        ].filter(
                          (opt) =>
                            opt.value === t.entidad ||
                            !tokens.some((tk) => tk.entidad === opt.value),
                        )}
                      />
                    </div>

                    <div className="flex-[2] w-full">
                      <FormInput
                        label="Token de Seguridad"
                        placeholder="Token provisto por el banco"
                        value={t.token}
                        onChange={(v) => updateTokenField(index, "token", v)}
                      />
                    </div>

                    {tokens.length > 1 && (
                      <button
                        onClick={() => removeTokenField(index)}
                        className="p-3.5 bg-red-100 text-red-600 rounded-2xl mb-1"
                      >
                        <RiDeleteBin6Line size={20} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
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
