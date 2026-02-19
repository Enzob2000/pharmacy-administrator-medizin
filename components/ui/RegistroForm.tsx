import { FaGoogle, FaApple, FaFacebook } from "react-icons/fa";
import Link from "next/link";

export default function RegisterForm() {
  return (
    <div className="bg-white rounded-[2.5rem] p-12 shadow-2xl border border-gray-50">
      <div className="text-center mb-8">
        <h2 className="text-xs font-bold text-gray-500 uppercase tracking-widest">
          Register with
        </h2>
      </div>

      <div className="flex justify-center gap-6 mb-8">
        <button className="p-4 border border-gray-100 rounded-2xl hover:bg-gray-50 transition-all hover:shadow-sm">
          <FaFacebook className="text-[#1877F2] text-xl" />
        </button>
        <button className="p-4 border border-gray-100 rounded-2xl hover:bg-gray-50 transition-all hover:shadow-sm">
          <FaApple className="text-black text-xl" />
        </button>
        <button className="p-4 border border-gray-100 rounded-2xl hover:bg-gray-50 transition-all hover:shadow-sm">
          <FaGoogle className="text-[#EA4335] text-xl" />
        </button>
      </div>

      <div className="relative flex items-center mb-8">
        <div className="flex-grow border-t border-gray-100"></div>
        <span className="px-3 text-gray-400 text-xs font-medium">ó</span>
        <div className="flex-grow border-t border-gray-100"></div>
      </div>

      <form className="space-y-6">
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider ml-1">
            Nombre de la empresa
          </label>
          <input
            type="text"
            placeholder="Ingresa el nombre de su empresa"
            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all placeholder:text-gray-300 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider ml-1">
            Correo Electrónico
          </label>
          <input
            type="email"
            placeholder="Ingresa el correo"
            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all placeholder:text-gray-300 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider ml-1">
            Contraseña
          </label>
          <input
            type="password"
            placeholder="Ingresa tu Contraseña"
            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all placeholder:text-gray-300 text-sm"
          />
        </div>

        <p className="text-[10px] text-gray-400 leading-relaxed px-1">
          Al continuar, aceptas nuestros{" "}
          <span className="text-[#005eff] font-semibold cursor-pointer">
            términos de servicio
          </span>{" "}
          y{" "}
          <span className="text-[#005eff] font-semibold cursor-pointer">
            política de privacidad
          </span>
          .
        </p>

        <button className="w-full bg-[#005eff] text-white font-bold py-4 rounded-2xl mt-4 shadow-xl shadow-blue-100 hover:bg-blue-600 transition-all text-sm uppercase">
          Botón
        </button>

        <p className="text-center text-xs text-gray-500 pt-2">
          ¿Ya tienes una cuenta?{" "}
          <Link href="/" className="text-[#005eff] font-bold hover:underline">
            Iniciar sesión
          </Link>
        </p>
      </form>
    </div>
  );
}
