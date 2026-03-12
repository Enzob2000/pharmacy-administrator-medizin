import {
  HiOutlineHome,
  HiOutlineUserGroup,
  HiOutlineChartPie,
  HiOutlineTemplate,
  HiOutlinePresentationChartLine,
  HiOutlineShoppingBag,
  HiOutlineDocumentText,
  HiOutlineClipboardList,
  HiOutlineLibrary,
  HiOutlineBadgeCheck,
  HiOutlineDocumentReport,
} from "react-icons/hi";
import { ReactElement } from "react";

export interface MenuItem {
  name: string;
  icon?: ReactElement;
  href: string;
  children?: MenuItem[];
  isHeader?: boolean;
}

const iconSize = 22;
// const subIconSize = 20;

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
  {
    name: "Usuarios",
    icon: <HiOutlineUserGroup size={iconSize} />,
    href: "/usuarios",
  },
  // {
  //   name: "Seniat",
  //   icon: <HiOutlineLibrary size={iconSize} />,
  //   href: "#",
  //   children: [
  //     {
  //       name: "Mis datos",
  //       icon: <HiOutlineDocumentText size={subIconSize} />,
  //       href: "/seniat/datos",
  //     },
  //     {
  //       name: "Historial de ordenes",
  //       icon: <HiOutlineClipboardList size={subIconSize} />,
  //       href: "/seniat/historial",
  //     },

  //     // 2. TÍTULO SECCIONADOR: "Reportes"
  //     {
  //       name: "Reportes",
  //       href: "#",
  //       isHeader: true,
  //     },

  //     // 3. Opciones de reportes
  //     {
  //       name: "Nota de Crédito",
  //       icon: <HiOutlineDocumentReport size={subIconSize} />,
  //       href: "/seniat/nota-credito",
  //     },
  //     {
  //       name: "Nota de Débito",
  //       icon: <HiOutlineDocumentReport size={subIconSize} />,
  //       href: "/seniat/nota-debito",
  //     },
  //     {
  //       name: "Documento de retención",
  //       icon: <HiOutlineDocumentText size={subIconSize} />,
  //       href: "/seniat/retencion",
  //     },
  //     {
  //       name: "Nota de entrega",
  //       icon: <HiOutlineDocumentText size={subIconSize} />,
  //       href: "/seniat/entrega",
  //     },
  //     {
  //       name: "Guía de despacho",
  //       icon: <HiOutlineClipboardList size={subIconSize} />,
  //       href: "/seniat/despacho",
  //     },
  //     {
  //       name: "Impuesto sobre la renta",
  //       icon: <HiOutlineLibrary size={subIconSize} />,
  //       href: "/seniat/islr",
  //     },
  //     {
  //       name: "Impuesto al Valor AGG",
  //       icon: <HiOutlineLibrary size={subIconSize} />,
  //       href: "/seniat/iva",
  //     },
  //     {
  //       name: "Mis Permisos",
  //       icon: <HiOutlineBadgeCheck size={subIconSize} />,
  //       href: "/seniat/permisos",
  //     },
  //   ],
  // },
];
