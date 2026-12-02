# Design

## Context

`checkout-pedidos` (ya archivado) guarda `subtotalCents` y `totalCents` por separado precisamente para este cambio. La creación del pedido ocurre en una transacción; el cupón debe validarse dentro de ella para que un pedido inválido no descuente stock.

## Goals / Non-Goals

**Goals**: cupones de porcentaje y monto fijo, cálculo en centavos enteros, integración atómica con el checkout, evolución documentada de la spec de checkout.

**Non-Goals**: administración de cupones, límites de uso, combinación de cupones.

## Decisions

### 1. Modelo

```prisma
enum CouponType { PORCENTAJE MONTO_FIJO }
model Coupon {
  id, code @unique, type CouponType, value Int, active Boolean @default(true),
  expiresAt DateTime?, minSubtotalCents Int @default(0), createdAt
}
```

`Order` gana `couponCode String?` y `discountCents Int @default(0)`. Se guarda el código (texto) y no una relación: si el cupón se borra o cambia, el pedido sigue mostrando lo que se aplicó.

### 2. Cálculo

- Porcentaje: `Math.floor(subtotal * value / 100)` — siempre a favor de la tienda por menos de un centavo y sin flotantes acumulados.
- Monto fijo: `Math.min(value, subtotal)` — el total nunca es negativo.
- Vencimiento: el cupón vence cuando `now > expiresAt`. `validateCoupon` recibe `now` para poder probarlo.

### 3. API (`src/lib/descuentos/`)

- `normalizeCouponCode(code)` → mayúsculas sin espacios en los extremos.
- `createCoupon(db, input)` → valida tipo y valor (`DiscountError`).
- `computeDiscount(coupon, subtotalCents)`.
- `validateCoupon(db, code, subtotalCents, now?)` → `{ code, discountCents, label }` o `DiscountError` con códigos `CUPON_INEXISTENTE`, `CUPON_INACTIVO`, `CUPON_VENCIDO`, `SUBTOTAL_MINIMO`.
- `seedCoupons(db)` → upsert por código (idempotente).

### 4. Integración con el checkout (MODIFIED)

`placeOrder(db, cartId, shipping, couponCode?)`: dentro de la transacción calcula el subtotal desde el carrito, valida el cupón con el cliente de la transacción **antes** de descontar stock y, si falla, lanza `OrderError("CUPON_INVALIDO", mensaje, { coupon })`. El total guardado es `subtotal − descuento`.

### 5. Interfaz

Campo "Cupón (opcional)" en el formulario de checkout, con su error por campo. La página del pedido ya muestra el subtotal cuando difiere del total; se agrega la línea "Descuento (CÓDIGO)".

## Risks / Trade-offs

- Sin límite de usos, un cupón puede usarse indefinidamente mientras esté activo y vigente; aceptado para el alcance del proyecto.
- El resumen del carrito no muestra el descuento antes de confirmar (solo al confirmar); se deja como mejora futura.
