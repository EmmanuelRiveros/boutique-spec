# Proposal

## Why

La tienda quiere hacer promociones (bienvenida, temporada, monto fijo a partir de cierta compra). Hoy el total del pedido siempre es igual al subtotal del carrito. El cambio `descuentos` agrega cupones y **modifica la spec ya archivada de `checkout-pedidos`** para que el pedido acepte un cupón y su total refleje el descuento. Es el cambio que demuestra cómo evoluciona una spec viva con una sección `MODIFIED`.

## What Changes

- Modelo `Coupon` (código único, tipo porcentaje o monto fijo, valor, activo, vencimiento opcional, subtotal mínimo) y campos `couponCode` y `discountCents` en `Order`.
- Lógica de dominio en `src/lib/descuentos/`: normalizar el código, validar el cupón contra el subtotal y la fecha, calcular el descuento en centavos enteros y cargar cupones de ejemplo.
- **MODIFIED** `checkout-pedidos` › "Crear pedido desde el carrito": el pedido acepta un cupón opcional; se guarda el código, el descuento y el total = subtotal − descuento. Un cupón inválido no crea el pedido ni toca existencias.
- **MODIFIED** `checkout-pedidos` › "Consulta del pedido": la consulta incluye subtotal, cupón y descuento.
- Interfaz: campo "Cupón" en `/checkout`; la confirmación del pedido muestra subtotal, descuento y total.

### Fuera de alcance

- Pantalla de administración de cupones (se cargan con el seed o desde la base de datos).
- Límite de usos por cupón o por cliente, cupones combinables, descuentos automáticos por producto o categoría.
- Envío gratis (no hay costo de envío).

## Capabilities

### New Capabilities

- `descuentos`: definición de cupones, validación y cálculo del descuento.

### Modified Capabilities

- `checkout-pedidos`: crear pedido con cupón opcional y total con descuento; la consulta muestra el descuento.

## Impact

- `prisma/schema.prisma` y una migración (`Coupon`, `Order.couponCode`, `Order.discountCents`). Los pedidos existentes quedan con descuento 0, así que su total no cambia.
- `src/lib/descuentos/`, `src/lib/pedidos/pedidos.ts`, `prisma/seed.ts`.
- `src/app/checkout/`, `src/app/pedidos/[id]/`.
- `tests/descuentos/` y nuevas pruebas en `tests/pedidos/`.
