import { useState, useEffect } from "react";
import { useApiQuery } from "@/hooks/useApi";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";

export interface CrearAgenteFormData {
  nombreAgente: string;
  id_pharmacy: string;
  permissions: string[];
  username: string;
  password: string;
  confirmPassword: string;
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
  });

  const [notification, setNotification] = useState<{
    show: boolean;
    type: "success" | "error";
    title: string;
    message: string;
  }>({ show: false, type: "success", title: "", message: "" });

  const { data: pharmacies = [] } = useApiQuery<any[]>(
    ["farmacias-select"],
    "/admin/Pharmacy/searchpharmacy",
  );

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
      });
    }
  }, [isOpen]);

  const { mutate, isPending } = useMutation({
    mutationFn: async (data: any) => {
      // Ajustar segun el endpoint real del backend
      await api.post("/admin/Pharmacy/createagent", data);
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
      if (!formData.nombreAgente || !formData.id_pharmacy) {
        setNotification({
          show: true,
          type: "error",
          title: "Datos incompletos",
          message: "Por favor completa el nombre y selecciona una farmacia.",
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

  const pharmacyOptions = pharmacies.map((p) => ({
    label: p.name,
    value: p.id_pharmacy,
  }));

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
  };
}
