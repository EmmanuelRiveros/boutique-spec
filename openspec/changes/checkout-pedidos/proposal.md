# Proposal

## Why

El cliente ya puede armar su carrito, pero no puede comprar. El cambio `checkout-pedidos` convierte el carrito en un pedido: captura los datos de envío, descuenta las existencias de forma segura, registra un pago simulado y da al pedido un ciclo de estados (pendiente, pagado, enviado, entregado, cancelado) que después usará el panel de administración.

## What Changes

- Modelos `Order` y `OrderItem` y el enum `OrderStatus` en Prisma. Cada línea del pedido guarda una copia (nombre, talla, color, SKU, precio) para que el pedido no cambie si después se edita o borra el producto.
- Lógica de dominio en `src/lib/pedidos/`:
  - validación de datos de envío (nombre, correo, teléfono de 10 dígitos, calle, ciudad, estado, código postal de 5 dígitos);
  - creación del pedido desde el carrito en una sola transacción: se descuenta el stock de cada variante con la operación condicional del inventario, se crea el pedido en estado `PENDIENTE` y se vacía el carrito; si una variante no alcanza, no cambia nada;
  - pago simulado con tarjetas de prueba (aprobada o rechazada) que pasa el pedido a `PAGADO`;
  - transiciones de estado permitidas; cancelar devuelve las existencias;
  - consulta del pedido por un identificador público no adivinable.
- Interfaz: página `/checkout` con el formulario de envío y el resumen, y página `/pedidos/[id]` con la confirmación, el estado y el formulario de pago simulado.

### Fuera de alcance

- Pagos reales, pasarelas y almacenamiento de datos de tarjeta (el número de tarjeta no se guarda).
- Costos de envío, paqueterías, guías de rastreo y facturación electrónica.
- Cuentas de cliente e historial de pedidos por cliente; correos de confirmación.
- Cupones y descuentos (cambio `descuentos`, que modificará esta spec).
- Pantalla de administración de pedidos (cambio `panel-admin`; usará las transiciones definidas aquí).

## Capabilities

### New Capabilities

- `checkout-pedidos`: datos de envío, creación del pedido desde el carrito, pago simulado y estados del pedido.

### Modified Capabilities

- Ninguna. Usa `carrito` e `inventario` sin cambiar sus requisitos.

## Impact

- `prisma/schema.prisma` y una migración nueva (`Order`, `OrderItem`, `OrderStatus`).
- `src/lib/pedidos/`: dominio y errores.
- `src/app/checkout/`, `src/app/pedidos/[id]/`: interfaz y Server Actions.
- `tests/pedidos/`: una prueba por escenario. Sin dependencias nuevas.
