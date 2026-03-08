// --- NUEVAS INTERFACES PARA COSTOS ---

export interface FacturaDetalle {
  id?: string;
  numero_factura: string;
  fecha_factura: string; // Formato ISO para manejar fecha y hora
  nombre_empresa: string;
  monto_total: number;
  rif?: string;
  base_imponible?: number;
  iva?: number;
  retiene_iva?: boolean;
  categoria?: "Caja General" | "Caja Chica"; // Para identificar origen
}

export interface RegistroCajaChica {
  fecha: string;
  numero_factura: string;
  monto: number;
  descripcion?: string;
}
