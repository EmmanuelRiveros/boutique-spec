# Tasks

> Regla: escribir primero la prueba del escenario, luego el código. Ejecutar `npm test` antes de marcar cada tarea.

## 1. Acceso

- [ ] 1.1 Pruebas "Contraseña correcta", "Contraseña incorrecta", "Sin sesión o con token falsificado" y "Panel sin contraseña configurada" + `src/lib/admin/sesion.ts`.
- [ ] 1.2 Proteger `/admin/:path*` en `src/proxy.ts` y agregar `ADMIN_PASSWORD` a `.env.example`.

## 2. Productos

- [ ] 2.1 Pruebas "Crear producto con precio en pesos" y "Precio inválido" + `parsePesosToCents`.
- [ ] 2.2 Pruebas "Editar producto" y "Slug duplicado al editar" + `updateProduct`.
- [ ] 2.3 Pruebas "Listado incluye productos ocultos" y "Eliminar producto con pedidos" + `listAdminProducts`, `deleteProduct`.

## 3. Variantes y existencias

- [ ] 3.1 Pruebas "Agregar variante con existencias", "Fijar existencias inválidas" y "Eliminar variante en carritos" + `deleteVariant`.

## 4. Pedidos

- [ ] 4.1 Pruebas "Filtrar pedidos por estado", "Marcar pedido como enviado" y "Cambio de estado no permitido desde el panel" + `listOrders`.

## 5. Interfaz

- [ ] 5.1 `/admin/login` y cierre de sesión.
- [ ] 5.2 `/admin` y `/admin/productos` (listado y alta).
- [ ] 5.3 `/admin/productos/[id]` (edición, variantes, existencias, eliminación).
- [ ] 5.4 `/admin/pedidos` (filtro y cambio de estado).

## 6. Validación

- [ ] 6.1 `npm test`, `npm run lint`, `npm run build` y `openspec validate panel-admin --strict`.
