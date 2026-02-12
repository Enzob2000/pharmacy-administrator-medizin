// Definimos la interfaz para los datos de la farmacia
interface Pharmacy {
  id: number;
  name: string;
  sales: number;
}

export default function FeaturedPharmacies() {
  // Datos de ejemplo basados en tu imagen
  const pharmacies: Pharmacy[] = [
    { id: 1, name: 'Farmacia Central', sales: 520 },
    { id: 2, name: 'Farmacia El Ahorro', sales: 950 },
    { id: 3, name: 'Farmacia San Juan', sales: 180 },
    { id: 4, name: 'Farmacia 24 Horas', sales: 1100 },
    { id: 5, name: 'Farmacia Cruz Roja', sales: 375 },
    { id: 6, name: 'Farmacia del Pueblo', sales: 680 },
  ];

  return (
    <div className="w-full p-4 md:p-6 bg-white rounded-3xl">
      {/* Título de la sección */}
      <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-6">
        Farmacias destacadas
      </h2>

      {/* Contenedor de la lista */}
      <div className="flex flex-col gap-3">
        {pharmacies.map((pharmacy) => (
          <div
            key={pharmacy.id}
            className="flex items-center p-3 bg-[#F4F4F4] hover:bg-gray-100 transition-colors rounded-xl border border-transparent"
          >
            {/* Icono / Logo placeholder */}
            <div className="flex-shrink-0 w-12 h-12 md:w-14 md:h-14 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg
                className="w-6 h-6 text-blue-600"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10h-4v4h-2v-4H7v-2h4V7h2v4h4v2z" />
              </svg>
            </div>

            {/* Información de la farmacia */}
            <div className="ml-4 flex-grow">
              <h3 className="text-base md:text-lg font-semibold text-gray-800 leading-tight">
                {pharmacy.name}
              </h3>
              <p className="text-sm text-gray-500">
                {pharmacy.sales.toLocaleString()} Unidades vendidas
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

