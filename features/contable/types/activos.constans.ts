// ==========================================
// Enums y Tipos Base (Nuevo Esquema)
// ==========================================

export type TipoCuenta =
  | "Ingreso"
  | "Activo"
  | "Pasivo"
  | "Patrimonio"
  | "Gasto";

export type EstadoMovimiento = "Pendiente" | "Pagado";

export interface DetalleFactura {
  rif: string;
  numero_factura: string;
  fecha_factura: string; // Datetime ISO
  fecha_vencimiento: string; // Datetime ISO
  monto_exento: number;
  base_imponible: number;
  iva: number;
  descuento: number;
}

export interface MovimientoFinanciero {
  id?: {
    table: string;
    key: {
      String: string;
    };
  };
  id_reporte: string;
  tipo_cuenta: TipoCuenta;
  categoria: string;
  concepto: string;
  monto: number;
  saldo_pendiente?: number;
  estado?: EstadoMovimiento;
  numero_comprobante?: string;
  detalles_factura?: DetalleFactura;
  fecha_registro: string; // Datetime ISO
}

// ==========================================
// Helpers Reutilizables (Legacy - para compatibilidad)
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
// Interfaz Principal (ReporteFinanciero)
// ==========================================

export interface ReporteFinanciero {
  id: {
    table: string;
    key: {
      String: string;
    };
  } | null;
  id_farmacia: string;
  periodo: string; // ISO String: "2026-03-01T00:00:00Z"
  empresa: string;
  total_ingresos: number;
  total_activos: number;
  total_pasivos: number;
  total_patrimonio: number;
  total_gastos: number;
  utilidad_neta: number;
  iva_debito: number;
  iva_credito: number;
  impuestos_por_pagar: number;
  inventario?: any;

  // Campos legacy para no romper el frontend inmediatamente
  ingresos?: {
    ventas_totales: number | null;
    otros_ingresos: ItemNombreMonto[];
    descuentos: ItemNombreMonto[];
  };
  activos?: {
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
    activos_corrientes: {
      isrl_retenido: ItemNombreMonto[];
      isrl_anticipo: ItemNombreMonto[];
      iva_debito: number;
      iva_credito: number;
    };
    activos_tangibles: ItemFinanciero[];
    activos_depreciables: ItemFinanciero[];
  };
  pasivos?: {
    cuentas_por_pagar: any[];
    cuentas_pagadas: any[];
    servicios_por_pagar: any[];
    sueldo_liquidacion: any;
    provisiones_por_pagar: any;
    retenciones: any[];
    impuestos_por_pagar: number;
    prestaciones_sociales: any[];
  };
  patrimonio?: any;
  gastos?: any;
  utilidades?: any;
}
