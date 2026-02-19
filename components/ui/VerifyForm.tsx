import Link from "next/link";

export default function VerifyForm() {
  return (
    <div className="bg-white rounded-[3rem] p-16 shadow-2xl border border-gray-50">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-extrabold text-[#005eff] tracking-tight mb-8">
          Verificacion del correo
        </h1>
        <p className="text-gray-500 text-xs leading-relaxed max-w-xs mx-auto">
          Hemos enviado al correo{" "}
          <span className="text-gray-900 font-bold italic">
            re****@righempress.com.ve
          </span>{" "}
          un código de verificación para validar que sea 100% real, por favor
          ingrese el código de 6 dígitos para continuar.
        </p>
      </div>

      <div className="flex flex-col items-center gap-6">
        <div className="w-full max-w-sm">
          <input
            type="text"
            placeholder="Ingresa el código"
            className="w-full p-4 bg-gray-50 border border-dashed border-gray-200 rounded-2xl text-center text-sm font-medium focus:bg-white focus:border-blue-500 outline-none transition-all placeholder:text-gray-300"
          />
        </div>

        <p className="text-[10px] text-gray-400">
          Reenviar código en{" "}
          <span className="text-[#005eff] font-bold">45 segundos</span>
        </p>

        <button className="w-full bg-[#005eff] text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-100 hover:bg-blue-600 transition-all text-sm uppercase">
          Verificar
        </button>

        <Link
          href="/register"
          className="text-[10px] text-gray-400 font-semibold hover:text-[#005eff] transition-colors"
        >
          Volver a introducir el correo
        </Link>
      </div>
    </div>
  );
}
