export interface PatrimonioItem {
  id?: string;
  nombre: string;
  monto: number;
}

export interface ResultadoItem {
  id?: string;
  anio: string;
  saldo: number;
}

export const columnsCapital = [
  { header: "NOMBRE", key: "concepto" },
  {
    header: "MONTO",
    key: "monto",
    render: (item: any) =>
      `${(item.monto || 0).toLocaleString("en-US", { minimumFractionDigits: 2 })} USD`,
  },
];

export const columnsReservas = [
  { header: "NOMBRE", key: "concepto" },
  {
    header: "MONTO",
    key: "monto",
    render: (item: any) =>
      `${(item.monto || 0).toLocaleString("en-US", { minimumFractionDigits: 2 })} USD`,
  },
];

export const columnsResultados = [
  { header: "CONCEPTO", key: "concepto" },
  {
    header: "MONTO",
    key: "monto",
    render: (item: any) =>
      `${(item.monto || 0).toLocaleString("en-US", { minimumFractionDigits: 2 })} USD`,
  },
];

export const MOCK_CAPITAL: PatrimonioItem[] = [
  { id: "1", nombre: "CAPITAL", monto: 2000.0 },
];

export const MOCK_RESERVAS: PatrimonioItem[] = [
  { id: "1", nombre: "RESERVA", monto: 2000.0 },
];

export const MOCK_RESULTADOS: ResultadoItem[] = [
  { id: "1", anio: "2021", saldo: 153000.0 },
  { id: "2", anio: "2022", saldo: -5700.0 },
  { id: "3", anio: "2023", saldo: 23000.0 },
];
