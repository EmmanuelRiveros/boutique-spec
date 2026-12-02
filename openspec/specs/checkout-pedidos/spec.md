# checkout-pedidos Specification

## Purpose

TBD - created by archiving change checkout-pedidos. Update Purpose after archive.

## Requirements

### Requirement: Datos de envío
El sistema SHALL exigir para cada pedido nombre completo, correo electrónico, teléfono, calle y número, ciudad, estado y código postal. El correo MUST tener un formato válido, el teléfono MUST tener 10 dígitos y el código postal MUST tener 5 dígitos. Los errores MUST indicarse por campo.

#### Scenario: Datos de envío válidos
- **WHEN** se capturan todos los campos con valores válidos
- **THEN** el sistema acepta los datos, sin espacios sobrantes

#### Scenario: Campos obligatorios vacíos
- **WHEN** se envía el formulario con el nombre y la ciudad vacíos
- **THEN** el sistema rechaza los datos e indica un error en el nombre y otro en la ciudad

#### Scenario: Correo inválido
- **WHEN** se captura el correo "ana@correo"
- **THEN** el sistema rechaza los datos con un error en el correo

#### Scenario: Teléfono o código postal inválidos
- **WHEN** se captura un teléfono de 8 dígitos y el código postal "1234A"
- **THEN** el sistema rechaza los datos con un error en el teléfono y otro en el código postal

### Requirement: Crear pedido desde el carrito
El sistema SHALL crear un pedido a partir del carrito y de datos de envío válidos, en una sola operación atómica: descontar las existencias de cada variante, registrar el pedido en estado pendiente con una copia de cada línea (producto, talla, color, SKU, precio unitario, cantidad e importe) y el total, y vaciar el carrito. Si alguna variante no tiene existencias suficientes, el sistema MUST NOT crear el pedido ni modificar existencias ni el carrito.

#### Scenario: Pedido creado
- **WHEN** el carrito tiene 2 piezas de una variante con 5 en existencia y 1 pieza de otra con 1 en existencia, y se confirma con datos válidos
- **THEN** se crea un pedido pendiente con 2 líneas y total igual al subtotal del carrito, las existencias quedan en 3 y 0, y el carrito queda vacío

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

### Requirement: Pago simulado
El sistema SHALL registrar el pago de un pedido pendiente con una tarjeta de prueba de 16 dígitos. La tarjeta "4000 0000 0000 0002" MUST ser rechazada; cualquier otra tarjeta de 16 dígitos se aprueba. El sistema MUST NOT guardar el número de tarjeta.

#### Scenario: Pago aprobado
- **WHEN** se paga un pedido pendiente con la tarjeta "4242 4242 4242 4242"
- **THEN** el pedido pasa a estado pagado y registra la fecha de pago

#### Scenario: Pago rechazado
- **WHEN** se paga un pedido pendiente con la tarjeta "4000 0000 0000 0002"
- **THEN** el sistema rechaza el pago con un error y el pedido sigue pendiente

#### Scenario: Tarjeta con formato inválido
- **WHEN** se paga con un número de tarjeta que no tiene 16 dígitos
- **THEN** el sistema rechaza el pago con un error de datos inválidos y el pedido sigue pendiente

#### Scenario: Pagar un pedido que no está pendiente
- **WHEN** se intenta pagar un pedido que ya está pagado
- **THEN** el sistema rechaza la operación con un error de transición inválida

### Requirement: Estados del pedido
Un pedido SHALL estar en uno de los estados pendiente, pagado, enviado, entregado o cancelado. Las únicas transiciones permitidas MUST ser: pendiente → pagado, pendiente → cancelado, pagado → enviado, pagado → cancelado y enviado → entregado. Al cancelar un pedido, el sistema MUST devolver a las existencias las cantidades de sus líneas.

#### Scenario: Avance normal del pedido
- **WHEN** un pedido pagado pasa a enviado y después a entregado
- **THEN** el pedido queda en estado entregado

#### Scenario: Transición no permitida
- **WHEN** se intenta pasar un pedido pendiente directamente a entregado
- **THEN** el sistema rechaza el cambio con un error de transición inválida y el pedido sigue pendiente

#### Scenario: Cancelar devuelve las existencias
- **WHEN** se cancela un pedido pagado que tenía 2 piezas de una variante con 3 en existencia
- **THEN** el pedido queda cancelado y la variante vuelve a tener 5 en existencia

#### Scenario: Pedido en estado final
- **WHEN** se intenta cancelar un pedido entregado
- **THEN** el sistema rechaza el cambio y el pedido sigue entregado

### Requirement: Consulta del pedido
El sistema SHALL permitir consultar un pedido por un identificador público aleatorio y no adivinable, con sus líneas, total, datos de envío y estado.

#### Scenario: Consultar pedido existente
- **WHEN** se consulta un pedido con su identificador público
- **THEN** el sistema devuelve sus líneas, total, datos de envío y estado

#### Scenario: Identificador desconocido
- **WHEN** se consulta un identificador público que no existe
- **THEN** el sistema indica que el pedido no existe
