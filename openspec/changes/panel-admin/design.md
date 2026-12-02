# Design

## Context

Las reglas de negocio ya existen: `createProduct`/`createVariant` (catálogo), `setVariantStock` (inventario) y `changeOrderStatus` (checkout-pedidos). El panel solo agrega acceso, edición/eliminación y pantallas. El detalle de producto se cachea con la etiqueta `catalogo`; el Proxy ya intercepta `/productos/:slug`.

## Goals / Non-Goals

**Goals**: acceso simple pero no falsificable, CRUD de productos y variantes, cambio de estado de pedidos, todo probado en `src/lib/admin/`.

**Non-Goals**: cuentas, roles, auditoría, subida de imágenes, gestión de categorías y cupones.

## Decisions

### 1. Sesión con una contraseña y cookie firmada

- `ADMIN_PASSWORD` en el entorno. Sin ella, `verifyAdminPassword` siempre devuelve `false`.
- Token de sesión = `HMAC-SHA256(ADMIN_PASSWORD, "boutique-admin-v1")` en hexadecimal, guardado en la cookie `admin` (httpOnly, sameSite strict, 8 horas). Cambiar la contraseña invalida todas las sesiones.
- Comparaciones con `timingSafeEqual`.
- `src/proxy.ts` amplía su `matcher` a `/admin/:path*`: sin sesión válida redirige a `/admin/login`. Cada Server Action vuelve a verificar (`requireAdmin`) porque las acciones también pueden invocarse directamente.

Se descartó NextAuth u otra librería: no hay usuarios y agregaría dependencias.

### 2. Precios en pesos

`parsePesosToCents("450.50") → 45050`: acepta enteros o hasta 2 decimales, con comas de miles opcionales; rechaza cero, negativos, texto y más de 2 decimales. Se hace con texto (no con `parseFloat * 100`) para no introducir errores de redondeo.

### 3. Productos y variantes

- `listAdminProducts(db)`: todos los productos con categoría, número de variantes y stock total.
- `updateProduct(db, id, input)`: mismas validaciones que `createProduct`; el slug duplicado se reporta como `CatalogError`. Las imágenes se reemplazan por la lista nueva de URLs.
- `deleteProduct(db, id)`: las variantes y líneas de carrito se borran en cascada; `OrderItem.variantId` queda en `NULL` (`onDelete: SetNull`, definido en checkout-pedidos), así el pedido conserva su copia.
- `deleteVariant(db, id)`: igual, en cascada para carritos.

### 4. Pedidos

`listOrders(db, status?)` ordena por `createdAt desc`; el cambio de estado usa `changeOrderStatus` y en la pantalla solo se ofrecen las transiciones de `TRANSITIONS`.

### 5. Interfaz

`/admin/login`, `/admin` (resumen), `/admin/productos`, `/admin/productos/nuevo`, `/admin/productos/[id]`, `/admin/pedidos?estado=`. Las páginas leen la base dentro de `<Suspense>`. Tras cada mutación de catálogo o stock: `updateTag("catalogo")`; tras cambiar un pedido: `refresh()` (y `updateTag` si se canceló, porque vuelve stock).

## Risks / Trade-offs

- Una sola contraseña compartida: suficiente para el proyecto escolar, no para producción.
- Sin protección CSRF adicional: las Server Actions de Next ya validan el origen y la cookie es `sameSite: strict`.
