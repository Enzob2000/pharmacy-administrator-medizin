// --- SECCIÓN: PASIVOS (DETALLADA) ---
export interface Pasivos {
  cuentas_por_pagar: CuentaPorPagar[];
  servicios_por_pagar: ItemNomina[];
  sueldo_liquidacion: {
    sueldos: ItemNomina[];
    liquidaciones: ItemNomina[];
  };
  provisiones_por_pagar: {
    utilidades: ItemNomina[];
    vacaciones: ItemNomina[];
    indemnizacion: ItemNomina[];
  };
  retenciones: ItemNomina[];
  impuestos_por_pagar: ItemNomina[];
  prestaciones_sociales: ItemNomina[];
}

// --- SUB-INTERFACES ESPECÍFICAS ---

export interface CuentaPorPagar {
  id?: string;
  nombre_empresa: string;
  monto: number;
  pagado: boolean;
  created_at?: string;
}

/**
 * Interfaz genérica para elementos que solo tienen nombre y monto
 * Aplica para servicios, sueldos, provisiones, retenciones, etc.
 */
export interface ItemNomina {
  id?: string;
  nombre: string;
  monto: number;
  created_at?: string;
}
