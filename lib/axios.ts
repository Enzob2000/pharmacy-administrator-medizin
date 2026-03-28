import axios from "axios";
import { signOut, getSession, signIn } from "next-auth/react";
import { useAuthStore } from "@/store/useAuthStore";

const cleanToken = (token: string | undefined): string => {
  if (!token) return "";
  return token.replace(/\s/g, "").replace(/[\x00-\x1F\x7F]/g, "");
};

const extractReportIdFromUrl = (url?: string): string | null => {
  if (!url) return null;

  const normalizedUrl = url.split("?")[0];
  const segments = normalizedUrl.split("/").filter(Boolean);
  const reportesIndex = segments.findIndex((segment) => segment === "reportes");

  if (reportesIndex === -1 || reportesIndex + 1 >= segments.length) {
    return null;
  }

  return segments[reportesIndex + 1] || null;
};

const buildReportPayloadFromRequest = (url?: string) => {
  const reportId = extractReportIdFromUrl(url);
  if (!reportId || !reportId.includes("_")) return null;

  const idSegments = reportId.split("_");
  const month = idSegments.pop();
  const year = idSegments.pop();
  const pharmacyId = idSegments.join("_");

  if (!pharmacyId || !year || !month) return null;

  const profile = useAuthStore.getState().profile;

  return {
    id_documento: reportId,
    id_farmacia: pharmacyId,
    nombre_empresa: profile?.name_group || "Empresa Medicina",
    periodo: `${year}-${month}-01T00:00:00Z`,
  };
};

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

api.interceptors.request.use(
  async (config) => {
    const session = await getSession();
    const isLoginPage =
      typeof window !== "undefined" && window.location.pathname === "/";

    if (
      (session as any)?.error === "RefreshAccessTokenError" ||
      (session as any)?.error === "CloudflareBlock"
    ) {
      const refreshToken = (session as any)?.refreshToken;

      if (refreshToken) {
        try {
          const resp = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh-token`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ token: refreshToken }),
            },
          );

          if (!resp.ok) {
            console.error("[Refresh nativo falló (HTTP)", resp.status);
            throw new Error(`HTTP ${resp.status}`);
          }

          const data = await resp.json();
          const profile = useAuthStore.getState().profile;
          if (
            data &&
            (data.token || data.access_token) &&
            !isLoginPage &&
            profile
          ) {
            const result = await signIn("credentials", {
              isDirectLogin: "true",
              userData: JSON.stringify({
                ...data,
                user: (session as any)?.user,
                // Asegurarnos de que si el backend no devolvió el user,
                // inyectemos el que ya teníamos en la sesión
                admin: (session as any)?.user,
              }),
              redirect: false,
            });

            if (result?.ok) {
              // // console.log("[Axios] Sesión inyectada con éxito");
              const newSession = await getSession();
              const newToken = (newSession as any)?.accessToken;
              if (newToken) {
                config.headers.Authorization = `Bearer ${cleanToken(newToken)}`;
                return config;
              }
            }
          }
        } catch (error) {
          console.error("[Axios] Error en refresh nativo:", error);
        }
      }

      // console.error("[Axios] Falló recuperación nativa. Redirigiendo...");
      signOut({ callbackUrl: "/" });
      return config;
    }

    const token = (session as any)?.accessToken || "";

    // --- GLOBAL REQUEST LOGGER ---
    const fullUrl = `${config.baseURL || ""}${config.url}`;
    // console.log(`[Axios Request] ${config.method?.toUpperCase()} ${fullUrl}`);
    if (config.data) {
      // console.log(`[Axios Body]`, JSON.stringify(config.data, null, 2));
    }

    if (token) {
      config.headers.Authorization = `Bearer ${cleanToken(token)}`;
    } else if (process.env.NEXT_PUBLIC_JWT) {
      // Fallback para tokens de ambiente si no hay sesión
      config.headers.Authorization = `Bearer ${cleanToken(process.env.NEXT_PUBLIC_JWT)}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // 1. Manejo de 401, 402, 403 para refresco de token ROBUSTO
    if (
      (error.response?.status === 401 ||
        error.response?.status === 402 ||
        error.response?.status === 403) &&
      !originalRequest._retry
    ) {
      if (isRefreshing) {
        return new Promise(function (resolve, reject) {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers["Authorization"] = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const session = await getSession();
        const refreshToken = (session as any)?.refreshToken;
        const isLoginPage =
          typeof window !== "undefined" && window.location.pathname === "/";
        const profile = useAuthStore.getState().profile;

        if (refreshToken && !isLoginPage && profile) {
          // 1. Pedimos el token al backend (Browser-side fetch)
          const resp = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh-token`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ token: refreshToken }),
            },
          );

          if (!resp.ok) throw new Error("Backend rejected refresh token");

          const data = await resp.json();
          const newToken = data.token || data.access_token;

          if (newToken) {
            const result = await signIn("credentials", {
              isDirectLogin: "true",
              userData: JSON.stringify({
                token: newToken,
                refresh_token: data.refresh_token || refreshToken,
                user: (session as any)?.user,
                admin: (session as any)?.user, // Para compatibilidad con la lógica de extraer datos
                expires_in: data.expires_in || 3600,
              }),
              redirect: false,
            });

            if (result?.ok) {
              processQueue(null, newToken);
              originalRequest.headers["Authorization"] =
                `Bearer ${cleanToken(newToken)}`;
              return api(originalRequest);
            }
          }
        }
        throw new Error("No se pudo recuperar la sesión");
      } catch (refreshError) {
        console.error("[Axios] Refresh falló:", refreshError);
        processQueue(refreshError, null);
        signOut({ callbackUrl: "/" });
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // 3. RECUPERACIÓN AUTOMÁTICA DE REPORTES (404 -> POST -> RETRY)
    const shouldRecoverMissingReport =
      error.response?.status === 404 &&
      originalRequest.url?.includes("/admin/reportes/") &&
      ["get", "post"].includes((originalRequest.method || "").toLowerCase()) &&
      !(originalRequest as any)._reportRecoveryAttempted;

    if (shouldRecoverMissingReport) {
      console.warn(
        "[Axios] Reporte no encontrado (404). Intentando generar automáticamente...",
      );

      try {
        const payload = buildReportPayloadFromRequest(originalRequest.url);

        if (payload) {
          (originalRequest as any)._reportRecoveryAttempted = true;

          await api.post("/admin/reportes", payload);

          console.log(
            "[Axios] Reporte generado con éxito. Reintentando petición original...",
          );

          return api(originalRequest);
        }
      } catch (postError: any) {
        console.error(
          "[Axios] Error al intentar generar reporte automático:",
          postError.response?.data || postError.message,
        );
        // Si el POST falla, lanzamos el error 404 original (o el del POST si es más relevante)
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  },
);

export default api;
