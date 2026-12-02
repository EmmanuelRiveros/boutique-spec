# Design

## Context

`carrito` guarda las líneas del visitante sin tocar el stock; `inventario` ofrece una disminución condicional (`stock >= cantidad`) que evita existencias negativas. El checkout debe juntar ambas cosas sin dejar estados a medias. Prisma 7 con el adaptador libSQL admite transacciones interactivas (`db.$transaction(async (tx) => …)`).

## Goals / Non-Goals

**Goals**: pedido atómico, copia inmutable de la compra, pago simulado, máquina de estados probada.

**Non-Goals**: pagos reales, envíos, cuentas de cliente, descuentos (los agrega `descuentos`).

## Decisions

### 1. Modelo

- `enum OrderStatus { PENDIENTE PAGADO ENVIADO ENTREGADO CANCELADO }`.
- `Order`: `publicId` (UUID, único, va en la URL), estado, datos de envío en columnas, `subtotalCents`, `totalCents`, `paidAt`, fechas.
- `OrderItem`: copia de `sku`, `productName`, `size`, `color`, `unitPriceCents`, `quantity`, `lineTotalCents`, y `variantId` opcional con `onDelete: SetNull` para que borrar una variante en el panel no borre ni invalide pedidos.

`totalCents` se guarda aparte de `subtotalCents` aunque hoy sean iguales: `descuentos` los hará distintos sin migrar datos antiguos.

### 2. Creación atómica

`placeOrder(db, cartId, shipping)`:
1. Valida los datos de envío fuera de la transacción (error `DATOS_INVALIDOS` con `fieldErrors`).
2. Dentro de `$transaction`: lee el carrito; si está vacío, `CARRITO_VACIO`. Por cada línea ejecuta `variant.updateMany({ where: { id, stock: { gte: q } }, data: { stock: { decrement: q } } })`; si `count === 0` lanza `STOCK_INSUFICIENTE` (la transacción revierte los descuentos previos). Crea el pedido con sus líneas y borra las líneas del carrito.

Se usa la misma condición atómica que `decreaseVariantStock` del inventario, pero con el cliente de la transacción.

### 3. Pago simulado

`payOrder(db, publicId, cardNumber)`: quita espacios y guiones; si no son 16 dígitos, `DATOS_INVALIDOS`; la tarjeta `4000000000000002` da `PAGO_RECHAZADO`; cualquier otra aprueba. El cambio a `PAGADO` usa `updateMany` con condición `status: PENDIENTE` para no pagar dos veces. El número nunca se guarda.

### 4. Transiciones

Tabla `TRANSITIONS` en `src/lib/pedidos/estados.ts`. `changeOrderStatus(db, orderId, to)` valida la transición (`TRANSICION_INVALIDA`) y, si `to` es `CANCELADO`, en la misma transacción devuelve el stock de las líneas que aún tienen variante. El panel de administración llamará a esta función.

### 5. Interfaz

- `/checkout`: lee la cookie del carrito dentro de `<Suspense>`, muestra el resumen y un formulario con `useActionState`; la acción devuelve errores por campo o redirige a `/pedidos/<publicId>`. Tras crear el pedido se llama a `updateTag("catalogo")` porque cambiaron existencias.
- `/pedidos/[id]`: confirmación con estado, líneas, total y envío; si está pendiente, formulario de pago simulado con las tarjetas de prueba indicadas en pantalla.

## Risks / Trade-offs

- Cualquiera con el enlace del pedido puede verlo: el `publicId` es un UUID aleatorio, suficiente para el alcance escolar.
- Un pedido pendiente que nunca se paga mantiene el stock descontado; el administrador puede cancelarlo para devolverlo.
