import Link from "next/link";
import { FaKey, FaUserCircle } from "react-icons/fa";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center bg-white overflow-x-hidden">
      {/* Fondo dividido */}
      <div className="absolute top-0 left-0 h-1/2 w-full bg-[#005eff]"></div>

      {/* Header con Logo y Botones de navegación rápida */}
      <div className="absolute top-0 left-0 w-full p-8 flex justify-between items-center z-20">
        <div className="flex items-center gap-2">
          <img
            src="/medizin.svg"
            alt="Medizin Logo"
            className="w-8 h-8 brightness-0 invert"
          />
          <span className="text-xl font-bold text-white tracking-tight">
            Medizin
          </span>
        </div>

        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-white text-sm font-semibold hover:opacity-80 transition-opacity"
          >
            <FaKey className="text-xs" />
            Iniciar sesión
          </Link>
          <Link
            href="/register"
            className="flex items-center gap-2 bg-white text-[#005eff] px-6 py-2 rounded-full text-sm font-bold shadow-lg hover:bg-gray-50 transition-all"
          >
            <FaUserCircle className="text-lg" />
            Registrame
          </Link>
        </div>
      </div>

      {/* Contenedor dinámico de los formularios */}
      <div className="relative z-10 w-full max-w-[480px] px-4">{children}</div>
    </div>
  );
}
