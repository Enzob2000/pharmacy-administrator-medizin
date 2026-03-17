# 🏥 Sistema Contable Medizin - Guía Técnica Final

Este documento resume los cambios realizados para estandarizar el módulo contable bajo el esquema unificado de **Activos** y **Pasivos**.

## 🚀 Logros Principales

1.  **Eliminación de Errores 400 (Backend Validation)**:
    - Se actualizaron todos los modales de registro (**Bancos, Sueldos, Retenciones, Provisiones, Gastos**) para enviar el objeto `detalles_factura` con los 8 campos obligatorios requeridos por el backend en Rust.
2.  **Solución al Abono de Deudas**:
    - Se estandarizó la extracción del ID de movimiento a formato `tabla:id` (String completo de SurrealDB).
    - Se añadió lógica de "fallback" para deudas antiguas (si `saldo_pendiente` es 0, se asume el `monto` total como deuda).
3.  **Refinamiento de UI/UX**:
    - **Sincronización de Tabs**: Los modales de registro ahora seleccionan automáticamente el tipo basado en el Tab activo.
    - **Búsqueda Unificada**: Se eliminaron las barras de búsqueda redundantes en Pasivos, centralizando todo en el buscador nativo de la `DataTable`.
    - **Caja General**: Se corrigió el cálculo de montos acumulados y se pulió el diseño de las tarjetas de resumen.

## 📊 Estructura de Datos (Frontend <-> Backend)

### `MovimientoFinanciero` (Modelo Core)

- `tipo_cuenta`: Enum (`Ingreso`, `Activo`, `Pasivo`, `Patrimonio`, `Gasto`).
- `categoria`: String filtrable (ej: "Bancos", "Sueldos").
- `concepto`: Nombre/Descripción.
- `monto`: Valor total de la operación.
- `saldo_pendiente`: (Opcional) Usado en Pasivos para abonos.
- `detalles_factura`: Objeto fiscal obligatorio (RIF, Factura, Fechas, Impuestos).

## 🛠️ Guía de Mantenimiento

### Abrir un Nuevo Mes

- El sistema utiliza un ID de reporte basado en la farmacia y el periodo (`farmacia_id_YYYY_MM`).
- Si un reporte no existe, se debe crear primero desde el endpoint `/admin/reportes`.

### Registro de Movimientos

- URL: `POST /admin/reportes/{id_doc}/movimientos`
- **Importante**: Siempre enviar el objeto `detalles_factura` completo, incluso con valores en `0` o `"N/A"`, para evitar errores de validación del DTO en Rust.

### Abonos

- URL: `POST /admin/movimientos/{id_movimiento}/abono`
- Payload: `{ "abono": numero }`

---

**Nota**: El sistema ahora es robusto ante cambios en el esquema y mantiene una estética premium en todas sus secciones.
