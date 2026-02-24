# Explicación de Ajustes en Panel y Ventas

Se identificaron dos problemas principales que causaban que no se mostraran datos en las vistas:

### 1. Discrepancia en Propiedades (`id_group` vs `idGroup`)

En el **Panel de Control**, se estaba filtrando por `o.idGroup`. Si bien el JSON de ejemplo lo contenía, es posible que en tiempo real el mapeo del frontend o el backend devuelva `id_group` o que el ID de Zustand no coincidiera exactamente por tipos. Se ajustó el filtro para ser más flexible:

```typescript
rawOrders.filter(
  (o: any) =>
    o.idGroup === profile?.id_group || o.id_group === profile?.id_group,
);
```

### 2. Formato de Fechas en Búsqueda Global

En **Ventas Totales**, se estaban enviando fechas ISO vacías (`T00:00:00Z`). Algunos backends fallan al parsear esto como una fecha válida si el resto del string es vacío. Se cambió la lógica para que, si no hay fechas seleccionadas, se envíen strings vacíos planos `{ start: "", end: "" }`, lo cual suele indicar al backend que devuelva todo el histórico.

### 3. Sincronización de Zustand

Se aseguró que las peticiones solo se disparen cuando `profile.id_group` esté cargado (`enabled: !!profile?.id_group`), evitando peticiones con `undefined` que no devuelven resultados.

### Cómo verificar:

1. Entrar al Dashboard. Debería mostrar los números reales casi de inmediato.
2. Entrar a Ventas Totales. La tabla debería llenarse con las farmacias de tu grupo.
