# Tasks

> Regla: escribir primero la prueba del escenario, luego el código. Ejecutar `npm test` antes de marcar cada tarea.

## 1. Modelo de datos

- [ ] 1.1 Agregar `CouponType`, `Coupon`, `Order.couponCode` y `Order.discountCents`; crear la migración `descuentos` y verificar que los pedidos existentes quedan con descuento 0.

## 2. Cupones

- [ ] 2.1 Pruebas "Registrar cupón válido", "Valor de cupón inválido" y "Código repetido" + `createCoupon`.

## 3. Cálculo

- [ ] 3.1 Pruebas "Descuento por porcentaje", "Redondeo del porcentaje", "Monto fijo mayor que el subtotal" y "Código en minúsculas y con espacios" + `computeDiscount`, `validateCoupon`.

## 4. Rechazos

- [ ] 4.1 Pruebas "Cupón inexistente", "Cupón inactivo", "Cupón vencido" y "Subtotal menor al mínimo".

## 5. Datos de ejemplo

- [ ] 5.1 Prueba "Carga repetida de cupones" + `seedCoupons` y llamada desde `prisma/seed.ts`.

## 6. Checkout (MODIFIED)

- [ ] 6.1 Actualizar la prueba "Pedido creado" (descuento cero) y agregar "Pedido con cupón" + cupón en `placeOrder`.
- [ ] 6.2 Prueba "Cupón no aplicable no crea pedido".
- [ ] 6.3 Actualizar "Consultar pedido existente" (subtotal, descuento).

## 7. Interfaz

- [ ] 7.1 Campo de cupón en `/checkout` y desglose del descuento en `/pedidos/[id]` y en el panel de pedidos.

## 8. Validación

- [ ] 8.1 `npm test`, `npm run lint`, `npm run build` y `openspec validate descuentos --strict`.
