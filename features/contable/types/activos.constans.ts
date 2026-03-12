// ==========================================
// Helpers Reutilizables
// ==========================================

export interface ItemNombreMonto {
  nombre: string;
  monto: number;
}

/**
 * Interfaz unificada para registros financieros con metadatos
 */
export interface ItemFinanciero {
  id?: string;
  nombre: string;
  monto?: number; // Opcional según el esquema
  costo?: number;
  depreciacion_anual?: number;
  created_at?: string;
}

export interface GastoBanco {
  banco: string;
  monto: number;
}

export interface ResultadoAnterior {
  anio: number;
  saldo: number;
}

// ==========================================
// Estructuras Específicas
// ==========================================

export interface SueldoLiquidacion {
  sueldos: ItemNombreMonto[];
  liquidaciones: ItemNombreMonto[];
}

export interface ProvisionesPorPagar {
  utilidades: ItemNombreMonto[];
  vacaciones: ItemNombreMonto[];
  indemnizacion: ItemNombreMonto[];
}

export interface Patrimonio {
  capital_del_negocio: ItemNombreMonto[];
  reserva_legal: ItemNombreMonto[];
  resultados_anteriores: ResultadoAnterior[];
}

export interface Gastos {
  administrativos: {
    sueldos: ItemNombreMonto[];
    vacaciones: ItemNombreMonto[];
  };
  bancarios: {
    comisiones: GastoBanco[];
    intereses: GastoBanco[];
  };
  mantenimiento: ItemNombreMonto[];
  servicio: ItemNombreMonto[];
  honorarios: ItemNombreMonto[];
}

export interface UtilidadBruta {
  ingresos: number;
  costos: number;
  total: number;
}

export interface UtilidadNeta {
  ingresos: number;
  costos: number;
  gastos: number;
  total: number;
}

// ==========================================
// Interfaz Principal (ReporteFinanciero)
// ==========================================

export interface ReporteFinanciero {
  // Ajustado al objeto ID del JSON
  id: {
    table: string;
    key: {
      String: string;
    };
  };
  id_farmacia: string;
  periodo: string; // ISO String: "2026-03-01T00:00:00Z"
  empresa: string;
  ingresos: {
    ventas_totales: number | null;
    otros_ingresos: ItemNombreMonto[];
    descuentos: ItemNombreMonto[];
  };
  activos: {
    caja_general: {
      subtotal: number;
      facturas: any[];
    };
    caja_chica: {
      subtotal: number;
      registros: any[];
    };
    bancos: any[];
    cuentas_por_cobrar: {
      clientes: any[];
      empleados: any[];
      otros: any[];
    };
    activos_intangibles: ItemFinanciero[];
    gastos_constitucion: ItemFinanciero[];
    garantias: ItemFinanciero[];
    inventario: {
      medicamentos: any[];
      material_medico: any[];
      miscelaneos: any[];
    };
    // REVISADO: Tu JSON muestra que IVA son números, no arrays.
    activos_corrientes: {
      isrl: ItemNombreMonto[]; // El único que se mantiene como array
      iva_debito: number; // Cambiado de array a number según tu JSON
      iva_credito: number; // Cambiado de array a number según tu JSON
    };
    activos_tangibles: ItemFinanciero[];
    activos_depreciables: ItemFinanciero[];
  };
  pasivos: {
    cuentas_por_pagar: any[];
    cuentas_pagadas: any[];
    servicios_por_pagar: any[];
    sueldo_liquidacion: SueldoLiquidacion;
    provisiones_por_pagar: ProvisionesPorPagar;
    retenciones: any[];
    impuestos_por_pagar: number; // Cambiado a number según tu JSON
    prestaciones_sociales: any[];
  };
  patrimonio: Patrimonio;
  gastos: Gastos;
  utilidades: {
    bruta: UtilidadBruta;
    neta: UtilidadNeta;
  };
}
