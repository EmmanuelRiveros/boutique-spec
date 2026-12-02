# panel-admin Specification

## Purpose

Define el panel de administración: acceso con contraseña, gestión de productos, variantes y existencias, y el cambio de estado de los pedidos.

## Requirements

### Requirement: Acceso de administrador
El panel SHALL estar disponible solo para quien inicie sesión con la contraseña de administrador configurada. Si no hay contraseña configurada, el panel MUST permanecer deshabilitado. La sesión MUST guardarse como un token firmado que no se pueda falsificar sin conocer la contraseña.

#### Scenario: Contraseña correcta
- **WHEN** se inicia sesión con la contraseña configurada
- **THEN** el sistema emite un token de sesión que se reconoce como válido

#### Scenario: Contraseña incorrecta
- **WHEN** se inicia sesión con una contraseña distinta
- **THEN** el sistema rechaza el acceso y no emite token

#### Scenario: Sin sesión o con token falsificado
- **WHEN** se verifica una petición sin token o con un token inventado
- **THEN** el sistema la trata como no autenticada

#### Scenario: Panel sin contraseña configurada
- **WHEN** no hay contraseña de administrador configurada y alguien intenta iniciar sesión
- **THEN** el sistema rechaza el acceso aunque la contraseña capturada esté vacía

### Requirement: Gestión de productos
El administrador SHALL poder listar todos los productos (incluidos los que no tienen variantes y por eso no se muestran en el catálogo), crearlos, editarlos y eliminarlos. El precio se captura en pesos y MUST guardarse en centavos enteros. Eliminar un producto MUST NOT modificar los pedidos ya registrados.

#### Scenario: Crear producto con precio en pesos
- **WHEN** el administrador crea un producto con precio "450.50"
- **THEN** el producto queda registrado con precio 45050 centavos

#### Scenario: Precio inválido
- **WHEN** el administrador captura el precio "abc", "0", "-10" o "12.345"
- **THEN** el sistema rechaza el precio con un error

#### Scenario: Editar producto
- **WHEN** el administrador cambia el nombre, la descripción y el precio de un producto
- **THEN** el producto queda con los datos nuevos

#### Scenario: Slug duplicado al editar
- **WHEN** el administrador cambia el slug de un producto por uno que ya usa otro producto
- **THEN** el sistema rechaza el cambio y el producto conserva su slug

#### Scenario: Listado incluye productos ocultos
- **WHEN** existe un producto sin variantes
- **THEN** aparece en el listado del administrador con cero variantes

#### Scenario: Eliminar producto con pedidos
- **WHEN** el administrador elimina un producto que aparece en un pedido
- **THEN** el producto y sus variantes desaparecen y el pedido conserva sus líneas con nombre, talla, color y precio

### Requirement: Gestión de variantes y existencias
El administrador SHALL poder agregar variantes, fijar sus existencias y eliminarlas, respetando las reglas de `catalogo-productos` e `inventario`. Eliminar una variante MUST quitarla de los carritos que la contengan.

#### Scenario: Agregar variante con existencias
- **WHEN** el administrador agrega la variante talla G, color "Verde", con 4 unidades
- **THEN** el producto tiene esa variante con 4 unidades

#### Scenario: Fijar existencias inválidas
- **WHEN** el administrador fija las existencias de una variante en -3
- **THEN** el sistema rechaza el cambio y las existencias no cambian

#### Scenario: Eliminar variante en carritos
- **WHEN** el administrador elimina una variante que está en un carrito
- **THEN** la variante desaparece y el carrito ya no la contiene

### Requirement: Gestión de pedidos
El administrador SHALL poder listar los pedidos del más reciente al más antiguo, filtrarlos por estado y cambiar su estado solo mediante las transiciones permitidas por `checkout-pedidos`.

#### Scenario: Filtrar pedidos por estado
- **WHEN** hay un pedido pendiente y uno pagado, y el administrador filtra por "pagado"
- **THEN** el listado muestra solo el pedido pagado

#### Scenario: Marcar pedido como enviado
- **WHEN** el administrador cambia un pedido pagado a enviado
- **THEN** el pedido queda enviado

#### Scenario: Cambio de estado no permitido desde el panel
- **WHEN** el administrador intenta pasar un pedido pendiente a enviado
- **THEN** el sistema rechaza el cambio con un error de transición inválida
