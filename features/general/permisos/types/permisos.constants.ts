export interface Permiso {
  id: string;
  nombre: string;
  fecha_registro: string;
  comprobante: string;
}

export const COLUMNS_PERMISOS = [
  { header: "NOMBRE DEL PERMISO", key: "nombre" },
  { header: "FECHA DE REGISTRO", key: "fecha_registro" },
  { header: "NUMERO DE COMPROBANTE", key: "comprobante" },
];
