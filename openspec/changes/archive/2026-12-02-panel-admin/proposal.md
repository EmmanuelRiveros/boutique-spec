# Proposal

## Why

Hasta ahora los productos solo se cargan con el seed y los pedidos solo cambian de estado desde el código. El equipo de la tienda necesita una pantalla para dar de alta y editar prendas, ajustar existencias y llevar los pedidos de "pagado" a "enviado" y "entregado" (o cancelarlos), sin tocar la base de datos a mano.

## What Changes

- Acceso restringido con una contraseña de administrador definida en la variable de entorno `ADMIN_PASSWORD`. Al iniciar sesión se guarda una cookie firmada (HMAC); el Proxy y cada Server Action la verifican.
- Lógica de dominio en `src/lib/admin/`: sesión, conversión de precios en pesos a centavos, listado y edición de productos, eliminación de productos y variantes, listado de pedidos por estado.
- Reutiliza `createProduct`/`createVariant` del catálogo, `setVariantStock` del inventario y `changeOrderStatus` de checkout-pedidos.
- Interfaz en `/admin`: inicio de sesión, productos (alta, edición, variantes, existencias, eliminación) y pedidos (filtro por estado y cambio de estado).
- Tras cada cambio de catálogo o stock se invalida la caché del catálogo (`updateTag("catalogo")`).

### Fuera de alcance

- Varias cuentas de administrador, roles, recuperación de contraseña o auditoría de cambios.
- Subida de imágenes: las imágenes se capturan como URLs.
- Gestión de categorías (se usan las del seed) y de cupones (los cupones llegan con `descuentos`).
- Reportes de ventas.

## Capabilities

### New Capabilities

- `panel-admin`: acceso de administrador, gestión de productos, variantes y existencias, y gestión de estados de pedidos.

### Modified Capabilities

- Ninguna. Las reglas de productos, existencias y estados se conservan; el panel las usa.

## Impact

- `src/lib/admin/`, `src/app/admin/`, `src/proxy.ts` (proteger `/admin`).
- `.env.example`: nueva variable `ADMIN_PASSWORD`.
- `tests/admin/`: una prueba por escenario. Sin dependencias nuevas ni migraciones.
