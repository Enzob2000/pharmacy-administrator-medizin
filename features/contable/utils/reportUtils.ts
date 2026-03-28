/**
 * Utilidades para la gestión de reportes contables
 */

export interface CreateReportPayload {
  id_documento: string;
  id_farmacia: string;
  nombre_empresa: string;
  periodo: string;
}

/**
 * Genera el ID del documento del reporte basado en el negocio y el periodo (año_mes)
 * Ej: negocioId_2024_03
 */
export const getReportId = (negocioId: string | undefined): string => {
  if (!negocioId) return "";

  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const periodo = `${year}_${month}`;

  // Limpiar el ID si tiene prefijo de base de datos (ej: "negocio:123" -> "123")
  const cleanId = negocioId.includes(":") ? negocioId.split(":")[1] : negocioId;

  return `${cleanId}_${periodo}`;
};

/**
 * Obtiene el objeto de periodo para la creación de reportes (ISO del primer día del mes)
 */
export const getInitialReportPeriod = (): string => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
};

/**
 * Construye el payload necesario para crear un reporte base a partir del id del documento.
 * Formato esperado del reportId: farmaciaId_YYYY_MM
 */
export const buildReportPayload = (
  reportId: string | undefined,
  companyName = "Empresa Medicina",
): CreateReportPayload | null => {
  if (!reportId || !reportId.includes("_")) return null;

  const idSegments = reportId.split("_");
  const month = idSegments.pop();
  const year = idSegments.pop();
  const pharmacyId = idSegments.join("_");

  if (!pharmacyId || !year || !month) return null;

  return {
    id_documento: reportId,
    id_farmacia: pharmacyId,
    nombre_empresa: companyName,
    periodo: `${year}-${month}-01T00:00:00Z`,
  };
};
