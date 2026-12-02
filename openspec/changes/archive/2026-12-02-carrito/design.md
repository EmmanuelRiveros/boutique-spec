# Design

## Context

`catalogo-productos` define `Product` y `Variant`; `inventario` agrega `Variant.stock`. No hay cuentas de cliente, así que el carrito pertenece a un visitante anónimo. Cache Components está activo: leer cookies obliga a renderizar esa parte dentro de un `<Suspense>`, y las cookies solo pueden escribirse desde Server Actions.

## Goals / Non-Goals

**Goals**: carrito persistente en la base, validado contra el stock, probado sin interfaz.

**Non-Goals**: reservar o descontar stock, carritos con usuario, expiración de carritos.

## Decisions

### 1. Carrito en base de datos + cookie con token

`Cart { id, token @unique, createdAt, updatedAt }` y `CartItem { cartId, variantId, quantity, @@unique([cartId, variantId]) }`. El token es `crypto.randomUUID()` y se guarda en la cookie `carrito` (httpOnly, sameSite lax, 30 días). Se descartó guardar el carrito completo en la cookie: el checkout necesita leerlo en el servidor y validarlo igual contra la base.

Al borrar una variante (panel admin) sus líneas se borran en cascada (`onDelete: Cascade`).

### 2. Validación con el stock, sin descontarlo

`addToCart` suma la cantidad ya existente en la línea más la nueva y la compara con `Variant.stock`. `setCartItemQuantity` compara la cantidad nueva. Ambas lanzan `CartError` con código `STOCK_INSUFICIENTE`, `CANTIDAD_INVALIDA` o `VARIANTE_INEXISTENTE`. El stock se vuelve a validar en el checkout porque puede cambiar entre que se agrega y se compra; por eso el resumen marca `stockSuficiente` por línea.

### 3. API de dominio (`src/lib/carrito/`)

- `getOrCreateCart(db, token?)` → `{ id, token, created }`
- `addToCart(db, cartId, variantId, quantity)`
- `setCartItemQuantity(db, cartId, variantId, quantity)` (0 = quitar)
- `removeFromCart(db, cartId, variantId)`, `clearCart(db, cartId)`
- `getCartSummary(db, cartId)` → `{ lines, itemCount, subtotalCents }`

### 4. Interfaz

- Server Actions en `src/app/carrito/actions.ts`; leen o escriben la cookie y llaman al dominio.
- El detalle de producto (cacheado con `"use cache"`) incluye la lista de variantes con su stock y muestra un formulario que llama a la acción. Tras agregar se redirige a `/carrito`.
- `/carrito` lee la cookie dentro de `<Suspense>`; sin cookie muestra el carrito vacío sin crear nada.
- El encabezado del layout muestra "Carrito (n)" dentro de `<Suspense>`.

## Risks / Trade-offs

- Los carritos abandonados se acumulan en la base. Aceptable para el alcance escolar; queda como trabajo futuro.
- El stock mostrado en el detalle (cacheado) puede estar desfasado; quien cambie stock invalida la etiqueta `catalogo`, y la validación real ocurre en el servidor al agregar.
