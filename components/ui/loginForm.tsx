"use client";
import { useState } from "react";
import {
  FaEye,
  FaEyeSlash,
  FaGoogle,
  FaApple,
  FaFacebook,
} from "react-icons/fa";
import Link from "next/link";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const { data: session, status } = useSession();
  const router = useRouter();
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL;

      const apiResponse = await fetch(`${apiUrl}/loginPharmacyGroup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      console.log(apiResponse);

      if (!apiResponse.ok) {
        const errorData = await apiResponse.json().catch(() => ({}));
        setError(
          errorData.message || "Credenciales incorrectas o error de red",
        );
        setIsLoading(false);
        return;
      }

      const userData = await apiResponse.json();

      console.log(
        "[LOGIN_DEBUG] Full userData:",
        JSON.stringify(userData, null, 2),
      );
      console.log("[LOGIN_DEBUG] Status:", apiResponse.status);

      const result = await signIn("credentials", {
        isDirectLogin: "true",
        userData: JSON.stringify(userData),
        redirect: false,
      });

      if (result?.error) {
        setError(result.error);
        setIsLoading(false);
      } else {
        // Guardamos el perfil en el store global de Zustand
        const user = userData.admin || userData.user;
        const group = userData.grouppharmacy;

        useAuthStore.getState().setProfile({
          id: String(user.id),
          name: group?.proprietary?.name || user.name || "",
          email: user.email,
          role: user.rol || user.role,
          id_group: String(group?.id || user.id_group || ""),
          name_group: String(group?.name_group || ""),
          id_user: String(user.id),
        });

        localStorage.setItem("startedSession", "true");
        window.location.href = "/panel";
      }
    } catch (err: any) {
      setError("Error de conexión con el servidor");
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-[2.5rem] p-12 shadow-2xl border border-gray-50">
      <div className="text-center mb-10">
        <h2 className="text-xl font-extrabold text-[#1a1a1a] tracking-tight">
          Iniciar sesión
        </h2>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 text-sm rounded-2xl text-center font-medium">
          {error}
        </div>
      )}

      <form className="space-y-6" onSubmit={handleLogin}>
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider ml-1">
            Correo electrónico o usuario
          </label>
          <input
            type="text"
            placeholder="Ingresa el correo"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full p-4 text-black bg-gray-50 border border-gray-100 rounded-2xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all placeholder:text-gray-300 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider ml-1">
            Contraseña
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Ingresa tu Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="text-black w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all placeholder:text-gray-300 text-sm"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600 transition-colors"
            >
              {showPassword ? (
                <FaEyeSlash className="text-lg" />
              ) : (
                <FaEye className="text-lg" />
              )}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between px-1">
          <label className="flex items-center gap-2 cursor-pointer group">
            <div className="relative flex items-center">
              <input
                type="checkbox"
                className="peer h-5 w-5 cursor-pointer appearance-none rounded border border-gray-200 transition-all checked:bg-[#005eff] checked:border-[#005eff]"
              />
              <svg
                className="absolute text-white w-3.5 h-3.5 mt-0.5 ml-0.5 opacity-0 peer-checked:opacity-100 pointer-events-none"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </div>
            <span className="text-xs font-medium text-gray-500 group-hover:text-gray-700">
              Recuérdame
            </span>
          </label>
          {/* <img
            src="/captcha_placeholder.png"
            alt="Captcha"
            className="h-8 opacity-50"
          /> */}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-[#005eff] text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-100 hover:bg-blue-600 transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? "Iniciando sesión..." : "Iniciar sesión"}
        </button>

        <div className="relative flex items-center py-4">
          <div className="flex-grow border-t border-gray-100"></div>
          <span className="px-3 text-gray-400 text-xs font-medium">or</span>
          <div className="flex-grow border-t border-gray-100"></div>
        </div>

        <div className="flex justify-center gap-6">
          <button className="p-3.5 border border-gray-100 rounded-2xl hover:bg-gray-50 transition-all hover:shadow-sm">
            <FaFacebook className="text-[#1877F2] text-xl" />
          </button>
          <button className="p-3.5 border border-gray-100 rounded-2xl hover:bg-gray-50 transition-all hover:shadow-sm">
            <FaApple className="text-black text-xl" />
          </button>
          <button className="p-3.5 border border-gray-100 rounded-2xl hover:bg-gray-50 transition-all hover:shadow-sm">
            <FaGoogle className="text-[#EA4335] text-xl" />
          </button>
        </div>

        <p className="text-center text-xs text-gray-500 pt-4">
          ¿No tienes una cuenta?{" "}
          <Link
            href="/register"
            className="text-[#005eff] font-bold hover:underline"
          >
            Regístrate
          </Link>
        </p>
      </form>
    </div>
  );
}
