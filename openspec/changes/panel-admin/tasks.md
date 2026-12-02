# Tasks

> Regla: escribir primero la prueba del escenario, luego el código. Ejecutar `npm test` antes de marcar cada tarea.

## 1. Acceso

- [x] 1.1 Pruebas "Contraseña correcta", "Contraseña incorrecta", "Sin sesión o con token falsificado" y "Panel sin contraseña configurada" + `src/lib/admin/sesion.ts`.
- [x] 1.2 Proteger `/admin/:path*` en `src/proxy.ts` y agregar `ADMIN_PASSWORD` a `.env.example`.

## 2. Productos

- [x] 2.1 Pruebas "Crear producto con precio en pesos" y "Precio inválido" + `parsePesosToCents`.
- [x] 2.2 Pruebas "Editar producto" y "Slug duplicado al editar" + `updateProduct`.
- [x] 2.3 Pruebas "Listado incluye productos ocultos" y "Eliminar producto con pedidos" + `listAdminProducts`, `deleteProduct`.

## 3. Variantes y existencias

- [x] 3.1 Pruebas "Agregar variante con existencias", "Fijar existencias inválidas" y "Eliminar variante en carritos" + `deleteVariant`.

## 4. Pedidos

- [x] 4.1 Pruebas "Filtrar pedidos por estado", "Marcar pedido como enviado" y "Cambio de estado no permitido desde el panel" + `listOrders`.

## 5. Interfaz

- [x] 5.1 `/admin/login` y cierre de sesión.
- [x] 5.2 `/admin` y `/admin/productos` (listado y alta).
- [x] 5.3 `/admin/productos/[id]` (edición, variantes, existencias, eliminación).
- [x] 5.4 `/admin/pedidos` (filtro y cambio de estado).

## 6. Validación

- [x] 6.1 `npm test`, `npm run lint`, `npm run build` y `openspec validate panel-admin --strict`.
