# Documentación Técnica: Cálculos y Formateo de Moneda

Este documento explica detalladamente cómo se procesan, calculan y visualizan los montos de ventas y órdenes en el sistema administrativo de Medicina Farmacia.

## 1. Fuentes de Datos (API)

El sistema consume principalmente dos endpoints para obtener información financiera:

- **Órdenes Generales**: `/admin/Orders/SearchOrders`
- **Estadísticas por Agente**: `/admin/Orders/SearchOrdersAgents`

### Campos Clave

| Campo              | Descripción                                                               | Origen             |
| :----------------- | :------------------------------------------------------------------------ | :----------------- |
| `totalreal`        | Monto total de la orden en **USD**.                                       | API (Orders)       |
| `rate`             | Tasa de cambio del día de la transacción.                                 | API (Orders/Stats) |
| `total_orders`     | En el endpoint de agentes, este campo suele contener el total en **USD**. | API (Stats)        |
| `categories.total` | Desglose por categoría del monto en **USD**.                              | API (Stats)        |

---

## 2. Fórmulas de Cálculo

La moneda base para el almacenamiento y la lógica es el **Dólar Estadounidense (USD)**. Los Bolívares (BS) se calculan siempre de forma dinámica para asegurar que reflejen la tasa exacta de la transacción.

### Cálculo de Bolívares (BS)

La fórmula utilizada en todos los componentes es:
`Monto_BS = Monto_USD * Tasa_transacción`

En código (React/TSX):

```tsx
const montoBS = totalreal * rate;
```

---

## 3. Reglas de Formateo Visual

Para mejorar la legibilidad y cumplir con los requerimientos de diseño premium, se aplican las siguientes reglas:

### Dólares (USD) - _Moneda Principal_

- **Posición**: Siempre arriba o de primero.
- **Estilo**: Fuente más grande (`text-lg`), negrita extra (`font-black`) y color azul (`text-blue-600`).
- **Formato**: Estándar americano (punto para decimales, coma para miles).
  - Ejemplo: `$1,234.56 USD`

### Bolívares (BS) - _Moneda Secundaria_

- **Posición**: Siempre debajo o de segundo.
- **Estilo**: Fuente pequeña (`text-[10px]`), negrita estándar (`font-bold`) y color gris (`text-gray-400`).
- **Formato**: **Sin separador de miles** y con coma para decimales.
  - Ejemplo: `1234,56 BS`

---

## 4. Implementación en Código

Para el formateo de Bolívares sin puntos de miles, utilizamos el siguiente patrón de JavaScript:

```tsx
montoBS.toLocaleString("es-VE", {
  minimumFractionDigits: 2,
  useGrouping: false, // Esto elimina los puntos de miles
});
```

### Ubicación de las Definiciones (Constants)

- **Órdenes**: `features/ordenes/types/ordenes.constants.tsx`
- **Estadísticas por Agente**: `features/ventasTotales/types/ventas_por_agente.constants.tsx`
- **Panel de Control**: `app/(secciones)/panel/page.tsx`

---

## 5. Casos Especiales

### Montos Pequeños

Si un monto en Bolívares es muy cercano a cero (ej. 0,01 BS), el sistema seguirá mostrando su equivalente en USD de forma destacada para evitar que la venta parezca inexistente o nula.

### Dashboard (Farmacias Destacadas / Categorías)

En los gráficos y listas del panel, el campo `total_orders` o `amount` que devuelve la API se interpreta correctamente como **USD**, corrigiendo errores previos donde se etiquetaba erróneamente como BS.
