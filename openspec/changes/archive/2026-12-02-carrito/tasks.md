# Tasks

> Regla: escribir primero la prueba del escenario, luego el código. Ejecutar `npm test` antes de marcar cada tarea.

## 1. Modelo de datos

- [x] 1.1 Agregar `Cart` y `CartItem` a `prisma/schema.prisma` y crear la migración `carrito`.
- [x] 1.2 Actualizar `tests/helpers/db.ts` para limpiar las tablas nuevas.

## 2. Carrito por visitante

- [x] 2.1 Pruebas "Primer acceso sin carrito", "Token existente" y "Token desconocido" + `getOrCreateCart`.

## 3. Agregar variantes

- [x] 3.1 Pruebas "Agregar variante con stock" y "Agregar la misma variante otra vez" + `addToCart`.
- [x] 3.2 Pruebas "Stock insuficiente al agregar" y "Variante agotada".
- [x] 3.3 Pruebas "Cantidad inválida al agregar" y "Variante inexistente".

## 4. Cambiar cantidades y quitar

- [x] 4.1 Pruebas "Cambiar cantidad válida", "Cambiar cantidad por encima del stock" y "Cantidad cero quita la línea" + `setCartItemQuantity`.
- [x] 4.2 Pruebas "Quitar una línea" y "Vaciar el carrito" + `removeFromCart`, `clearCart`.

## 5. Resumen

- [x] 5.1 Pruebas "Subtotal del carrito", "Carrito vacío" y "Stock que bajó después de agregar" + `getCartSummary`.

## 6. Interfaz

- [x] 6.1 Server Actions del carrito con la cookie `carrito`.
- [x] 6.2 Formulario "Agregar al carrito" en el detalle del producto (variantes agotadas deshabilitadas).
- [x] 6.3 Página `/carrito` con cambio de cantidad, quitar, vaciar y subtotal.
- [x] 6.4 Enlace "Carrito (n)" en el encabezado.

## 7. Validación

- [x] 7.1 `npm test`, `npm run lint`, `npm run build` y `openspec validate carrito --strict`.
