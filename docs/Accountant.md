# API: Accountant
Actualizado: 16 de marzo de 2026

Base de dominio: https://medizins.com
Scope HTTP real: /admin

Prefijo efectivo de esta feature:
- /admin/reportes
- /admin/movimientos

## Resumen funcional
La feature Accountant implementa un modelo contable unificado basado en movimientos. En lugar de exponer endpoints separados por cada submodulo (activos, pasivos, gastos, etc.), centraliza el registro diario en una sola tabla de movimientos y usa una consolidacion mensual para recalcular cabecera fiscal/financiera del reporte.

Flujos principales:
1. Abrir mes contable (crea reporte maestro en cero).
2. Registrar movimientos (ingresos, activos, pasivos, patrimonio, gastos).
3. Listar movimientos por tipo/categoria para renderizar UI.
4. Gestionar cuentas por pagar (abonos y estado).
5. Consolidar mes (inventario + IVA debito/credito + totales).

## Arquitectura (resumen tecnico)
- Controladores HTTP: src/features/accountant/src/infrastructure/controllers/gestion.rs
- Casos de uso: src/features/accountant/src/application/use_case/new.rs
- Repositorio SurrealDB: src/features/accountant/src/infrastructure/repositories/new.rs
- Modelos compartidos: src/shape/src/models/model_accountant.rs

Casos de uso activos:
- CreateReporteMensualUseCase: inicia el reporte del periodo.
- GestionarMovimientosUseCase: registrar/listar/abonar/cambiar estado (incluye eliminar, no expuesto por HTTP).
- ConsolidarMesContableUseCase: ejecuta sincronizaciones y recalculo global.

## Modelos y enums

### TipoCuenta
Valores permitidos:
- Ingreso
- Activo
- Pasivo
- Patrimonio
- Gasto

### EstadoMovimiento
Valores permitidos:
- Pendiente
- Pagado

### DetalleFactura
Objeto opcional para movimientos con soporte fiscal:
```json
{
  "rif": "J-12345678-9",
  "numero_factura": "F-000123",
  "fecha_factura": "2026-03-01T00:00:00Z",
  "fecha_vencimiento": "2026-03-30T00:00:00Z",
  "monto_exento": 0.0,
  "base_imponible": 120.0,
  "iva": 19.2,
  "descuento": 0.0
}
```

### MovimientoFinanciero (persistido en movimientos_financieros)
Campos:
- id: Option<RecordId>
- id_reporte: String
- tipo_cuenta: TipoCuenta
- categoria: String
- concepto: String
- monto: f64
- saldo_pendiente: Option<f64>
- estado: Option<EstadoMovimiento>
- numero_comprobante: Option<String>
- detalles_factura: Option<DetalleFactura>
- fecha_registro: Datetime

Nota: fecha_registro se setea en servidor al registrar movimiento.

### ReporteFinanciero (persistido en reporte_financiero)
Campos:
- id: Option<RecordId>
- id_farmacia: String
- periodo: Datetime
- empresa: String
- total_ingresos: f64
- total_activos: f64
- total_pasivos: f64
- total_patrimonio: f64
- total_gastos: f64
- utilidad_neta: f64
- iva_debito: f64
- iva_credito: f64
- impuestos_por_pagar: f64
- inventario: Option<Inventario>

## Endpoints

### 1) Crear reporte mensual
Metodo: POST
Ruta: /admin/reportes

Body:
```json
{
  "id_documento": "marzo_2026_farmacia_01",
  "id_farmacia": "pharmacies:abc123",
  "nombre_empresa": "Farmacia Central",
  "periodo": "2026-03-01T00:00:00Z"
}
```

Respuesta exitosa:
- Status: 201 Created
- Body: ReporteFinanciero inicializado con totales en 0.

Reglas:
- id_documento define el RecordId del reporte maestro.
- empresa en respuesta se llena con nombre_empresa del request.

Errores:
- 500 Internal Server Error: error de persistencia/DB.

---

### 2) Registrar movimiento financiero
Metodo: POST
Ruta: /admin/reportes/{id_reporte}/movimientos

Path params:
- id_reporte: String (debe corresponder al reporte maestro).

Body (CreateMovimientoDto):
```json
{
  "tipo_cuenta": "Pasivo",
  "categoria": "Servicios por pagar",
  "concepto": "Factura de electricidad marzo",
  "monto": 150.0,
  "saldo_pendiente": 150.0,
  "estado": "Pendiente",
  "numero_comprobante": "REC-7788",
  "detalles_factura": {
    "rif": "J-12345678-9",
    "numero_factura": "F-7788",
    "fecha_factura": "2026-03-05T00:00:00Z",
    "fecha_vencimiento": "2026-03-20T00:00:00Z",
    "monto_exento": 0.0,
    "base_imponible": 150.0,
    "iva": 24.0,
    "descuento": 0.0
  }
}
```

Respuesta exitosa:
- Status: 201 Created
- Body: MovimientoFinanciero guardado (incluye id y fecha_registro).

Reglas:
- Un solo endpoint cubre ingresos/activos/pasivos/patrimonio/gastos.
- saldo_pendiente y estado son opcionales, pero recomendados para pasivos.
- detalles_factura es opcional; si existe, su iva puede entrar en calculo de IVA credito.

Errores:
- 500 Internal Server Error: error en insercion o serializacion.

---

### 3) Listar movimientos por filtro
Metodo: GET
Ruta: /admin/reportes/{id_reporte}/movimientos

Path params:
- id_reporte: String

Query params:
- tipo_cuenta (requerido): Ingreso | Activo | Pasivo | Patrimonio | Gasto
- categoria (opcional): String exacto

Ejemplo:
- /admin/reportes/marzo_2026_farmacia_01/movimientos?tipo_cuenta=Pasivo&categoria=Servicios%20por%20pagar

Respuesta exitosa:
- Status: 200 OK
- Body: Array de MovimientoFinanciero

Orden:
- Retorna en orden descendente por fecha_registro.

Errores:
- 500 Internal Server Error: fallo de consulta.

---

### 4) Abonar deuda (pago parcial o total)
Metodo: POST
Ruta: /admin/movimientos/{id_movimiento}/abono

Path params:
- id_movimiento: String

Body:
```json
{
  "abono": 50.0
}
```

Respuesta exitosa:
- Status: 200 OK
- Body: MovimientoFinanciero actualizado.

Reglas de negocio:
- El abono debe ser mayor que 0.
- Nuevo saldo: (saldo_pendiente OR monto) - abono.
- Nuevo estado:
  - Pagado, si saldo <= 0.0
  - Pendiente, si saldo > 0.0

Errores:
- 400 Bad Request: abono <= 0.
- 400 Bad Request: errores de validacion/negocio propagados por caso de uso.

---

### 5) Actualizar estado manualmente
Metodo: PATCH
Ruta: /admin/movimientos/{id_movimiento}/estado

Body:
```json
{
  "estado": "Pagado"
}
```

Respuesta exitosa:
- Status: 200 OK
- Body: MovimientoFinanciero actualizado.

Uso esperado:
- Correccion manual de estado en casos operativos.

Errores:
- 500 Internal Server Error: fallo en update.

---

### 6) Consolidar mes contable
Metodo: POST
Ruta: /admin/reportes/{id_reporte}/consolidar/{id_farmacia}

Path params:
- id_reporte: String
- id_farmacia: String

Respuesta exitosa:
- Status: 200 OK
- Body: ReporteFinanciero actualizado con cabecera consolidada.

Orquestacion interna (en orden):
1. Sincronizar inventario desde pharmacies.
2. Calcular IVA debito mensual desde orders.
3. Calcular IVA credito mensual desde movimientos_financieros.detalles_factura.iva.
4. Consolidar impuestos del mes (iva_debito - iva_credito).
5. Recalcular totales globales del reporte.

Notas importantes:
- Los pasos 1-4 registran advertencia si fallan y el flujo continua.
- Si falla el recalculo final (paso 5), retorna error.

Errores:
- 500 Internal Server Error: error critico al recalcular totales o persistir cambios.

## Reglas de calculo en consolidacion

### Totales del reporte
- total_ingresos = ventas_del_mes + ingresos_extras
- total_gastos = suma de movimientos tipo Gasto
- total_pasivos = suma de movimientos tipo Pasivo con estado Pendiente
- utilidad_neta = total_ingresos - total_gastos

Donde:
- ventas_del_mes proviene de orders.totalreal filtradas por farmacia y periodo.
- ingresos_extras proviene de movimientos tipo Ingreso.

### Impuestos
- iva_debito: calculado desde IVA de medications en orders del periodo.
- iva_credito: suma de detalles_factura.iva en movimientos del reporte.
- impuestos_por_pagar = iva_debito - iva_credito

## Tabla de endpoints (resumen)
- POST /admin/reportes
- POST /admin/reportes/{id_reporte}/movimientos
- GET /admin/reportes/{id_reporte}/movimientos
- POST /admin/movimientos/{id_movimiento}/abono
- PATCH /admin/movimientos/{id_movimiento}/estado
- POST /admin/reportes/{id_reporte}/consolidar/{id_farmacia}

## Comportamiento de errores y validaciones
- La capa HTTP no normaliza todos los errores a un solo formato JSON.
- Dependiendo del endpoint, algunos errores retornan body texto plano.
- Recomendacion para cliente: manejar codigos HTTP y fallback de parseo cuando el body no sea JSON estructurado.

## Consideraciones para frontend
- Para cuentas por pagar, enviar estado=Pendiente y saldo_pendiente inicial.
- Si un registro requiere credito fiscal, incluir detalles_factura.
- Ejecutar consolidacion luego de cierres diarios/semanales o al cerrar mes para refrescar dashboard contable.

## Diferencias frente a documentacion legacy
- Ya no se usan endpoints separados por seccion contable (activos/pasivos/gastos).
- El endpoint universal de movimientos reemplaza rutas antiguas por modulo.
- La consolidacion mensual centraliza calculos fiscales y totales.

## Referencia de codigo
- Controladores: src/features/accountant/src/infrastructure/controllers/gestion.rs
- Config de rutas: src/features/accountant/src/infrastructure/controllers/controllers.rs
- DI: src/features/accountant/src/infrastructure/controllers/di.rs
- Casos de uso: src/features/accountant/src/application/use_case/new.rs
- Repositorio: src/features/accountant/src/infrastructure/repositories/new.rs
- Modelos: src/shape/src/models/model_accountant.rs
