"use client";
import LoginForm from "@/components/ui/LoginForm";
import { useSession } from "next-auth/react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FaKey, FaUserCircle } from "react-icons/fa";

export default function LoginPage() {
  const { status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated") {
      router.push("/panel");
    }
  }, [status, router]);

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center bg-white overflow-x-hidden">
      {/* Fondo azul */}
      <div className="absolute top-0 left-0 h-1/2 w-full bg-[#005eff]"></div>

      {/* HEADER RESPONSIVE */}
      <header className="relative z-20 w-full">
        <div className="max-w-[1200px] mx-auto p-6 md:p-10 flex flex-col md:flex-row justify-between items-center gap-6">
          {/* Logo - Siempre arriba en móvil */}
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

          {/* Botones - En fila abajo del logo en móvil, a la derecha en PC */}
          <nav className="flex items-center gap-4 sm:gap-8">
            <Link
              href="/"
              className="flex items-center gap-2 text-white text-sm font-semibold hover:opacity-80 transition-opacity"
            >
              <FaKey className="text-xs" />
              <span>Iniciar sesión</span>
            </Link>
            <Link
              href="/register"
              className="flex items-center gap-2 bg-white text-[#005eff] px-6 py-2.5 rounded-full text-sm font-bold shadow-xl hover:bg-gray-50 transition-all"
            >
              <FaUserCircle className="text-lg" />
              <span>Registrarme</span>
            </Link>
          </nav>
        </div>
      </header>

      {/* CONTENEDOR DEL FORMULARIO */}
      <main className="relative z-10 w-full max-w-[480px] px-4 pb-10 mt-4 md:mt-10 lg:mt-20">
        <LoginForm />
      </main>
    </div>
  );
}
