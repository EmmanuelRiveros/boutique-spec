# Tasks

> Regla: escribir primero la prueba del escenario, luego el código. Ejecutar `npm test` antes de marcar cada tarea.

## 1. Modelo de datos

- [ ] 1.1 Agregar `OrderStatus`, `Order` y `OrderItem` a `prisma/schema.prisma` y crear la migración `checkout_pedidos`.
- [ ] 1.2 Limpiar las tablas nuevas en `tests/helpers/db.ts`.

## 2. Datos de envío

- [ ] 2.1 Pruebas "Datos de envío válidos" y "Campos obligatorios vacíos" + `validateShipping`.
- [ ] 2.2 Pruebas "Correo inválido" y "Teléfono o código postal inválidos".

## 3. Crear pedido

- [ ] 3.1 Prueba "Pedido creado" + `placeOrder` transaccional.
- [ ] 3.2 Pruebas "Carrito vacío" y "Datos de envío inválidos no crean pedido".
- [ ] 3.3 Prueba "Stock insuficiente al confirmar" (nada cambia).
- [ ] 3.4 Prueba "El pedido conserva los datos de la compra".

## 4. Pago simulado

- [ ] 4.1 Pruebas "Pago aprobado" y "Pago rechazado" + `payOrder`.
- [ ] 4.2 Pruebas "Tarjeta con formato inválido" y "Pagar un pedido que no está pendiente".

## 5. Estados

- [ ] 5.1 Pruebas "Avance normal del pedido" y "Transición no permitida" + `changeOrderStatus`.
- [ ] 5.2 Pruebas "Cancelar devuelve las existencias" y "Pedido en estado final".

## 6. Consulta

- [ ] 6.1 Pruebas "Consultar pedido existente" e "Identificador desconocido" + `getOrderByPublicId`.

## 7. Interfaz

- [ ] 7.1 Página `/checkout` con formulario, errores por campo y resumen.
- [ ] 7.2 Página `/pedidos/[id]` con confirmación y pago simulado.

## 8. Validación

- [ ] 8.1 `npm test`, `npm run lint`, `npm run build` y `openspec validate checkout-pedidos --strict`.
