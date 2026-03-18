import {
  HiOutlineChartBar,
  HiOutlineTag,
  HiOutlineLibrary,
  HiOutlineTrendingUp,
  HiOutlineClipboardList,
  HiOutlineCash,
} from "react-icons/hi";
import { ReactElement } from "react";

const iconSize = 20;

export interface MenuItem {
  name: string;
  icon?: ReactElement;
  href: string;
  children?: MenuItem[];
  isHeader?: boolean;
}

export const MENU_ITEMS_CONTABLE: MenuItem[] = [
  {
    name: "Activos",
    icon: <HiOutlineChartBar size={iconSize} />,
    href: "/activos",
    children: [
      { name: "Cajas", href: "/cajas" },
      { name: "Cuentas por cobrar", href: "/cuentas" },
      { name: "Bancos", href: "/bancos" },
      { name: "Activos intangibles", href: "/activos-intangibles" },
      { name: "Gastos Constitución", href: "/constitucion" },
      { name: "Garantía", href: "/garantia" },
      { name: "Inventario", href: "/inventario" },
      { name: "ISLR / IVA", href: "/activos-corrientes" },
      // { name: "Otros activos corrientes", href: "/otros-activos-corrientes" },
      { name: "Activos tangibles", href: "/activos-tangibles" },
      { name: "Activos depreciables", href: "/activos-depreciables" },
    ],
  },
  {
    name: "Pasivos",
    icon: <HiOutlineTag size={iconSize} />,
    href: "/pasivos",
    children: [
      { name: "Pasivos", href: "/pasivo" },
      { name: "Servicio por pagar", href: "/servicio-pagar" },
      { name: "Sueldo/Liquidación", href: "/sueldos" },
      { name: "Provisiones por pagar", href: "/provisiones" },
      { name: "Retenciones", href: "/retenciones" },
      { name: "Impuestos por pagar", href: "/impuestos-por-pagar" },
      { name: "Prestaciones Sociales", href: "/prestaciones-sociales" },
      { name: "Utilidades", href: "/utilidades" },
    ],
  },
  {
    name: "Patrimonio",
    icon: <HiOutlineLibrary size={iconSize} />,
    href: "/patrimonio",
    children: [
      { name: "Patrimonio del negocio", href: "/capital-negocio" },
      { name: "Reserva legal", href: "/reserva-legal" },
      { name: "Resultados anteriores", href: "/resultados-anteriores" },
    ],
  },
  {
    name: "Ingresos",
    icon: <HiOutlineTrendingUp size={iconSize} />,
    href: "/ingresos",
    children: [
      { name: "Otros ingresos", href: "/otros-ingresos" },
      { name: "Descuentos", href: "/descuentos" },
    ],
  },
  {
    name: "Costos",
    icon: <HiOutlineClipboardList size={iconSize} />,
    href: "/costos",
  },
  {
    name: "Gastos",
    icon: <HiOutlineCash size={iconSize} />,
    href: "/gastos",
    children: [
      // { name: "Gastos administrativos", href: "/gastos-administrativos" },
      { name: "Gastos bancarios", href: "/gastos-bancarios" },
      { name: "Mantenimiento", href: "/mantenimiento" },
      { name: "Servicios", href: "/servicios" },
      { name: "Honorarios", href: "/honorarios" },
    ],
  },
];
