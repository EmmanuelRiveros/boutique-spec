# Tasks

> Regla: escribir primero la prueba del escenario, luego el código. Ejecutar `npm test` antes de marcar cada tarea.

## 1. Modelo de datos

- [x] 1.1 Agregar `OrderStatus`, `Order` y `OrderItem` a `prisma/schema.prisma` y crear la migración `checkout_pedidos`.
- [x] 1.2 Limpiar las tablas nuevas en `tests/helpers/db.ts`.

## 2. Datos de envío

- [x] 2.1 Pruebas "Datos de envío válidos" y "Campos obligatorios vacíos" + `validateShipping`.
- [x] 2.2 Pruebas "Correo inválido" y "Teléfono o código postal inválidos".

## 3. Crear pedido

- [x] 3.1 Prueba "Pedido creado" + `placeOrder` transaccional.
- [x] 3.2 Pruebas "Carrito vacío" y "Datos de envío inválidos no crean pedido".
- [x] 3.3 Prueba "Stock insuficiente al confirmar" (nada cambia).
- [x] 3.4 Prueba "El pedido conserva los datos de la compra".

## 4. Pago simulado

- [x] 4.1 Pruebas "Pago aprobado" y "Pago rechazado" + `payOrder`.
- [x] 4.2 Pruebas "Tarjeta con formato inválido" y "Pagar un pedido que no está pendiente".

## 5. Estados

- [x] 5.1 Pruebas "Avance normal del pedido" y "Transición no permitida" + `changeOrderStatus`.
- [x] 5.2 Pruebas "Cancelar devuelve las existencias" y "Pedido en estado final".

## 6. Consulta

- [x] 6.1 Pruebas "Consultar pedido existente" e "Identificador desconocido" + `getOrderByPublicId`.

## 7. Interfaz

- [x] 7.1 Página `/checkout` con formulario, errores por campo y resumen.
- [x] 7.2 Página `/pedidos/[id]` con confirmación y pago simulado.

## 8. Validación

- [x] 8.1 `npm test`, `npm run lint`, `npm run build` y `openspec validate checkout-pedidos --strict`.
