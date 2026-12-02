# Proposal

## Why

El catálogo muestra prendas con variantes y existencias, pero el cliente todavía no puede apartar lo que quiere comprar. Sin un carrito no hay forma de llegar al checkout. El cambio `carrito` permite reunir variantes y cantidades en una selección temporal, validando contra el inventario para que nunca se acepte más de lo que hay.

## What Changes

- Nuevos modelos `Cart` y `CartItem` en Prisma: un carrito por visitante (identificado con un token aleatorio en una cookie) y una línea por variante.
- Lógica de dominio en `src/lib/carrito/`: obtener o crear el carrito, agregar una variante, cambiar la cantidad de una línea, quitar una línea, vaciar el carrito y obtener el resumen con subtotal.
- Toda cantidad del carrito se valida contra las existencias actuales de la capacidad `inventario` (sin descontarlas).
- Interfaz: selector de variante y cantidad con botón "Agregar al carrito" en el detalle del producto, página `/carrito` y enlace al carrito en el encabezado.

### Fuera de alcance

- Descontar existencias: el carrito no compra nada; el stock se descuenta en `checkout-pedidos`.
- Reservas temporales de stock y vencimiento de carritos abandonados.
- Carritos ligados a cuentas de usuario (no hay registro de clientes) y fusión de carritos entre dispositivos.
- Cupones y descuentos (cambio `descuentos`).

## Capabilities

### New Capabilities

- `carrito`: selección temporal de variantes y cantidades de un visitante, validada contra las existencias.

### Modified Capabilities

- Ninguna. El carrito usa `inventario` y `catalogo-productos` sin cambiar sus requisitos.

## Impact

- `prisma/schema.prisma` y una migración nueva (`Cart`, `CartItem`).
- `src/lib/carrito/`: funciones de dominio y errores.
- `src/app/carrito/`, `src/app/productos/[slug]/`, `src/app/layout.tsx`: interfaz y Server Actions.
- `tests/carrito/`: una prueba por escenario. Sin dependencias nuevas.
