import { useState, useEffect, useMemo } from "react";
import { useApiQuery } from "@/hooks/useApi";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuthStore } from "@/store/useAuthStore";
import { ulid } from "ulid";

export const PHONE_PREFIXES = ["0412", "0422", "0414", "0424", "0416", "0426"];

export interface CrearAgenteFormData {
  nombreAgente: string;
  id_pharmacy: string;
  permissions: string[];
  username: string;
  password: string;
  confirmPassword: string;
  email: string;
  sanitary_registration_number: string;
  mpp_registration: string;
  birth_date: string;
  phonePrefix: string;
  phoneBody: string;
  phone_number: string;
  role: string;
}

export function useCrearAgenteForm(isOpen: boolean, onClose: () => void) {
  const queryClient = useQueryClient();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<CrearAgenteFormData>({
    nombreAgente: "",
    id_pharmacy: "",
    permissions: [],
    username: "",
    password: "",
    confirmPassword: "",
    email: "",
    sanitary_registration_number: "",
    mpp_registration: "",
    birth_date: "",
    phonePrefix: "0412",
    phoneBody: "",
    phone_number: "",
    role: "Agente", // Default role
  });

  const [notification, setNotification] = useState<{
    show: boolean;
    type: "success" | "error";
    title: string;
    message: string;
  }>({ show: false, type: "success", title: "", message: "" });

  const profile = useAuthStore((state) => state.profile);

  const { data: pharmacies = [] } = useApiQuery<any[]>(
    ["farmacias-select", profile?.id_group],
    profile?.id_group
      ? `/admin/Pharmacy/searchpharmacyforgroup/${profile.id_group}`
      : "/admin/Pharmacy/searchpharmacy",
    { enabled: isOpen },
  );

  const pharmacyOptions = useMemo(() => {
    if (!Array.isArray(pharmacies)) return [];

    return pharmacies
      .map((p: any) => {
        // Intentamos obtener el ID de todas las formas posibles observadas en el proyecto
        const id = p.id_pharmacy || p.id || p.id_farmacia || p._id;
        return {
          label: p.name || p.pharmacy_name || p.nombre || "Sin nombre",
          value: id !== undefined && id !== null ? String(id) : "",
        };
      })
      .filter((opt) => opt.value !== "");
  }, [pharmacies]);

  // // console.log("[AGENT_DEBUG] Profile:", profile);
  // // console.log("[AGENT_DEBUG] Pharmacies raw:", pharmacies);
  // // console.log("[AGENT_DEBUG] Pharmacy options:", pharmacyOptions);
  // // console.log("[AGENT_DEBUG] Current id_pharmacy:", formData.id_pharmacy);

  useEffect(() => {
    if (!isOpen) {
      setStep(1);
      setFormData({
        nombreAgente: "",
        id_pharmacy: "",
        permissions: [],
        username: "",
        password: "",
        confirmPassword: "",
        email: "",
        sanitary_registration_number: "",
        mpp_registration: "",
        birth_date: "",
        phonePrefix: "0412",
        phoneBody: "",
        phone_number: "",
        role: "admin",
      });
    }
  }, [isOpen]);

  const { mutate, isPending } = useMutation({
    mutationFn: async (data: any) => {
      // Obtenemos datos del grupo del store
      const profile = useAuthStore.getState().profile;

      const payload = {
        group_id: profile?.id_group || "",
        group_name: profile?.name_group || "",
        email: data.email,
        sanitary_registration_number: data.sanitary_registration_number,
        mpp_registration: data.mpp_registration,
        birth_date: data.birth_date,
        phone_number: `+58${data.phonePrefix.slice(1)}${data.phoneBody}`,
        agent_id: ulid(),
        agent_username: data.username,
        agent_password: data.password,
        medicines: [],
        orders: [],
        pending_orders: [],
        pharmacyName:
          pharmacies.find((p: any) => {
            const id = p.id_pharmacy || p.id || p.id_farmacia || p._id;
            return String(id) === String(data.id_pharmacy);
          })?.name ||
          pharmacies.find((p: any) => {
            const id = p.id_pharmacy || p.id || p.id_farmacia || p._id;
            return String(id) === String(data.id_pharmacy);
          })?.pharmacy_name ||
          "",
        pharmacyId: data.id_pharmacy,
        permits: data.permissions,
        role: data.role,
      };

      // console.log("[AGENT_DEBUG] Payload:", JSON.stringify(payload, null, 2));

      await api.post("/admin/Agent/create", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agentes"] });
      setNotification({
        show: true,
        type: "success",
        title: "Agente Creado",
        message: "El agente ha sido registrado exitosamente.",
      });
    },
    onError: (err: any) => {
      setNotification({
        show: true,
        type: "error",
        title: "Error",
        message:
          err.response?.data?.message || "No se pudo registrar el agente.",
      });
    },
  });

  const handleContinue = () => {
    if (step === 1) {
      const missingFields = [];
      if (!formData.nombreAgente) missingFields.push("Nombre del Agente");
      if (!formData.email) missingFields.push("Email");
      if (!formData.phoneBody || formData.phoneBody.length !== 7)
        missingFields.push("Teléfono (debe tener 7 dígitos)");
      if (!formData.id_pharmacy) missingFields.push("Farmacia");
      if (!formData.sanitary_registration_number)
        missingFields.push("Registro Sanitario");
      if (!formData.mpp_registration) missingFields.push("Registro MPP");
      if (!formData.birth_date) missingFields.push("Fecha de Nacimiento");
      if (formData.permissions.length === 0)
        missingFields.push("Cargos (selecciona al menos uno)");

      if (missingFields.length > 0) {
        setNotification({
          show: true,
          type: "error",
          title: "Datos incompletos",
          message: `Faltan los siguientes campos: ${missingFields.join(", ")}.`,
        });
        return;
      }
      setStep(2);
    } else {
      if (
        !formData.username ||
        !formData.password ||
        formData.password !== formData.confirmPassword
      ) {
        setNotification({
          show: true,
          type: "error",
          title: "Error de credenciales",
          message:
            "Verifica que el usuario este completo y las contraseñas coincidan.",
        });
        return;
      }
      mutate(formData);
    }
  };

  const togglePermission = (perm: string) => {
    setFormData((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(perm)
        ? prev.permissions.filter((p) => p !== perm)
        : [...prev.permissions, perm],
    }));
  };

  const handlePhoneBodyChange = (val: string) => {
    const numeric = val.replace(/\D/g, "").slice(0, 7);
    setFormData((prev) => ({ ...prev, phoneBody: numeric }));
  };

  return {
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
  };
}
