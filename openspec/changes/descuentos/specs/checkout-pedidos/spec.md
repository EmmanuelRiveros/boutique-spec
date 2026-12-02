# Spec Delta

## MODIFIED Requirements

### Requirement: Crear pedido desde el carrito
El sistema SHALL crear un pedido pendiente desde el carrito, con datos de envío válidos y un cupón opcional, en una operación atómica que descuenta existencias, copia las líneas, guarda subtotal, cupón, descuento y total (subtotal menos descuento) y vacía el carrito. Si falta stock o el cupón no es aplicable, el sistema MUST NOT crear el pedido ni modificar existencias ni el carrito.

#### Scenario: Pedido creado
- **WHEN** el carrito tiene 2 piezas de una variante con 5 en existencia y 1 pieza de otra con 1 en existencia, y se confirma con datos válidos y sin cupón
- **THEN** se crea un pedido pendiente con 2 líneas, descuento cero y total igual al subtotal del carrito, las existencias quedan en 3 y 0, y el carrito queda vacío

#### Scenario: Pedido con cupón
- **WHEN** el carrito tiene un subtotal de 159900 centavos y se confirma con el cupón de 10 por ciento "BIENVENIDA10"
- **THEN** el pedido guarda el subtotal 159900, el cupón "BIENVENIDA10", el descuento 15990 y el total 143910

#### Scenario: Cupón no aplicable no crea pedido
- **WHEN** se confirma un carrito con un cupón vencido
- **THEN** el sistema rechaza la operación con el error del cupón, no crea el pedido, no cambia existencias y el carrito conserva sus líneas

#### Scenario: Carrito vacío
- **WHEN** se intenta confirmar un pedido con el carrito vacío
- **THEN** el sistema rechaza la operación con un error de carrito vacío y no crea pedidos

#### Scenario: Stock insuficiente al confirmar
- **WHEN** el carrito tiene 3 piezas de una variante cuyas existencias bajaron a 2 y se confirma el pedido
- **THEN** el sistema rechaza la operación con un error de stock insuficiente que nombra el producto, no crea el pedido, no cambia ninguna existencia y el carrito conserva sus líneas

#### Scenario: Datos de envío inválidos no crean pedido
- **WHEN** se confirma un carrito con datos de envío inválidos
- **THEN** el sistema rechaza la operación con los errores por campo y no cambia existencias ni el carrito

#### Scenario: El pedido conserva los datos de la compra
- **WHEN** después de crear un pedido se cambia el precio del producto
- **THEN** el pedido conserva el precio unitario y el total con los que se compró

### Requirement: Consulta del pedido
El sistema SHALL permitir consultar un pedido por un identificador público aleatorio y no adivinable, con sus líneas, subtotal, cupón aplicado, descuento, total, datos de envío y estado.

#### Scenario: Consultar pedido existente
- **WHEN** se consulta un pedido con su identificador público
- **THEN** el sistema devuelve sus líneas, subtotal, descuento, total, datos de envío y estado

#### Scenario: Identificador desconocido
- **WHEN** se consulta un identificador público que no existe
- **THEN** el sistema indica que el pedido no existe
