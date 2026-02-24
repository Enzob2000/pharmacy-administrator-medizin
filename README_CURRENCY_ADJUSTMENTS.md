# Ajustes de Visualización de Moneda

Este documento detalla los cambios realizados para estandarizar la visualización de precios en la aplicación, priorizando el Dólar Estadounidense (USD) sobre el Bolívar (BS).

## Cambios Realizados

### 1. Lista de Órdenes

- **Archivo**: `features/ordenes/types/ordenes.constants.tsx`
- **Cambio**: Se invirtió el orden en la columna de "Total". Ahora el monto en **USD** aparece primero, en color azul y con un tamaño más prominente. El monto en **BS** aparece debajo, en color gris y más pequeño.

### 2. Estadísticas por Agente

- **Archivo**: `app/(secciones)/porAgentes/page.tsx` y `features/ventasTotales/types/ventas_por_agente.constants.tsx`
- **Cambio**:
  - Se corrigió el cálculo de los totales para separar USD y BS.
  - Se actualizó la tabla de agentes para mostrar el total en **USD** de forma destacada y el equivalente en **BS** debajo.
  - Se incluyó el `rate` (tasa de cambio) en los datos del agente para asegurar conversiones precisas en la vista.

### 3. Panel de Control (Dashboard)

- **Archivos**: `features/ItemPharmacy.tsx` y `features/reportes/components/VentasByCategory.tsx`
- **Cambio**: Se corrigieron las etiquetas de moneda. Anteriormente, algunos valores que estaban en USD mostraban el sufijo "BS". Se han actualizado para mostrar el símbolo "$" y el sufijo "USD".

## Guía de Mantenimiento

Para mantener esta consistencia en futuras secciones, siga estas reglas:

1. **Prominencia de USD**: Siempre muestre el valor en USD primero o en la parte superior. Use un estilo `font-bold` y preferiblemente el color azul (`text-blue-600`) para el USD.
2. **BS como Secundario**: El valor en Bolívares debe ser informativo y secundario. Use un tamaño de fuente menor (ej. `text-[10px]`) y colores suaves (ej. `text-gray-400`).
3. **Conversión**: Siempre use el campo `rate` que viene en la data de la orden para realizar la conversión de USD a BS: `valorUSD * rate`.
4. **Etiquetado**: Asegúrese de usar los sufijos "USD" y "BS" (o "BsS") correctamente para evitar confusiones al usuario.
