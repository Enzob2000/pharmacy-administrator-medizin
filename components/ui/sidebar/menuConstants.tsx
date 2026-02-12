import {
  HiOutlineHome,
  HiOutlineUserGroup,
  HiOutlineChartPie,
  HiOutlineTemplate,
  HiOutlinePresentationChartLine,
  HiOutlineShoppingBag,
} from "react-icons/hi";
import { ReactElement } from "react";

export interface MenuItem {
  name: string;
  icon: ReactElement;
  href: string;
  children?: MenuItem[];
}

const iconSize = 22;

export const MENU_ITEMS: MenuItem[] = [
  {
    name: "Panel de control",
    icon: <HiOutlineTemplate size={iconSize} />,
    href: "/panel",
  },
  {
    name: "Estadísticas",
    icon: <HiOutlinePresentationChartLine size={iconSize} />,
    href: "/ventasTotales",
    children: [
      {
        name: "Ventas totales",
        icon: <HiOutlineChartPie size={iconSize} />,
        href: "/ventasTotales",
      },
      {
        name: "Ventas por Agentes",
        icon: <HiOutlineUserGroup size={iconSize} />,
        href: "/porAgentes",
      },
    ],
  },
  {
    name: "Mis farmacias",
    icon: <HiOutlineHome size={iconSize} />,
    href: "/farmacias",
    children: [
      {
        name: "Farmacias",
        icon: <HiOutlineHome size={iconSize} />,
        href: "/farmacias",
      },
      {
        name: "Agentes",
        icon: <HiOutlineUserGroup size={iconSize} />,
        href: "/agentes",
      },
    ],
  },
  {
    name: "Ordenes",
    icon: <HiOutlineShoppingBag size={iconSize} />,
    href: "/ordenes",
  },
];
