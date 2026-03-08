// ==========================================
// Helpers Reutilizables
// ==========================================

export interface ItemNombreMonto {
  nombre: string;
  monto: number;
}

/**
 * Interfaz unificada para registros financieros con metadatos
 * Utilizada en activos intangibles, tangibles, depreciables, etc.
 */
export interface ItemFinanciero {
  id?: string;
  nombre: string;
  monto: number; // Mantenemos monto para consistencia
  costo?: number; // Añadimos costo para el nuevo esquema
  depreciacion_anual?: number;
  created_at?: string;
}

export interface ItemCosto {
  nombre: string;
  costo: number;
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

export interface GastosAdministrativos {
  sueldos: ItemNombreMonto[];
  vacaciones: ItemNombreMonto[];
}

export interface GastosBancarios {
  comisiones: GastoBanco[];
  intereses: GastoBanco[];
}

export interface Gastos {
  administrativos: GastosAdministrativos;
  bancarios: GastosBancarios;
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

export interface Utilidades {
  bruta: UtilidadBruta;
  neta: UtilidadNeta;
}

export interface Ingresos {
  otros_ingresos: ItemNombreMonto[];
  descuentos: ItemNombreMonto[];
}

// ==========================================
// Interfaz Principal (ReporteFinanciero)
// ==========================================

export interface ReporteFinanciero {
  id: string;
  id_farmacia: string;
  periodo: string;
  empresa: string;
  activos: {
    caja_general: {
      subtotal: number;
      facturas: any[];
    };
    caja_chica: {
      subtotal: number;
      registros: any[];
    };
    bancos: GastoBanco[];
    cuentas_por_cobrar: {
      clientes: ItemNombreMonto[];
      empleados: ItemNombreMonto[];
      otros: ItemNombreMonto[];
    };
    // Actualizados para usar ItemFinanciero
    activos_intangibles: ItemFinanciero[];
    gastos_constitucion: ItemFinanciero[];
    garantias: ItemFinanciero[];
    inventario: {
      medicamentos: ItemNombreMonto[];
      material_medico: ItemNombreMonto[];
      miscelaneos: ItemNombreMonto[];
    };
    activos_corrientes: {
      isrl: ItemNombreMonto[];
      iva_debito: ItemNombreMonto[];
      iva_credito: ItemNombreMonto[];
    };
    // Actualizados para usar ItemFinanciero
    activos_tangibles: ItemFinanciero[];
    activos_depreciables: ItemFinanciero[];
  };
  pasivos: {
    cuentas_por_pagar: ItemNombreMonto[];
    servicios_por_pagar: ItemNombreMonto[];
    sueldo_liquidacion: SueldoLiquidacion;
    provisiones_por_pagar: ProvisionesPorPagar;
    retenciones: ItemNombreMonto[];
    impuestos_por_pagar: ItemNombreMonto[];
    prestaciones_sociales: ItemNombreMonto[];
  };
  patrimonio: Patrimonio;
  ingresos: Ingresos;
  gastos: Gastos;
  utilidades: Utilidades;
}
