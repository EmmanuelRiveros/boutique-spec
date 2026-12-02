# carrito Specification

## Purpose

Define el carrito de compra de cada visitante: agregar, cambiar y quitar piezas de una variante, siempre validado contra las existencias, y el resumen con subtotal.

## Requirements

### Requirement: Carrito por visitante
El sistema SHALL mantener un carrito por visitante, identificado por un token aleatorio y no adivinable. Un carrito nuevo MUST estar vacío.

#### Scenario: Primer acceso sin carrito
- **WHEN** un visitante sin token de carrito pide su carrito
- **THEN** el sistema crea un carrito vacío con un token nuevo

#### Scenario: Token existente
- **WHEN** un visitante pide su carrito con el token de un carrito existente
- **THEN** el sistema devuelve ese mismo carrito con sus líneas

#### Scenario: Token desconocido
- **WHEN** un visitante pide su carrito con un token que no existe
- **THEN** el sistema crea un carrito vacío nuevo con otro token

### Requirement: Agregar variantes al carrito
El sistema SHALL permitir agregar una variante con una cantidad entera positiva. Si la variante ya está en el carrito, la cantidad MUST sumarse a la existente. La cantidad total de la línea MUST NOT superar las existencias de la variante. Agregar al carrito MUST NOT modificar las existencias.

#### Scenario: Agregar variante con stock
- **WHEN** se agregan 2 unidades de una variante que tiene 5 en existencia
- **THEN** el carrito tiene una línea de esa variante con cantidad 2 y el stock de la variante sigue siendo 5

#### Scenario: Agregar la misma variante otra vez
- **WHEN** el carrito tiene 2 unidades de una variante y se agrega 1 más
- **THEN** el carrito tiene una sola línea de esa variante con cantidad 3

#### Scenario: Stock insuficiente al agregar
- **WHEN** el carrito tiene 4 unidades de una variante con 5 en existencia y se intentan agregar 2 más
- **THEN** el sistema rechaza la operación con un error de stock insuficiente y la línea conserva 4 unidades

#### Scenario: Variante agotada
- **WHEN** se intenta agregar una variante con stock cero
- **THEN** el sistema rechaza la operación con un error de stock insuficiente

#### Scenario: Cantidad inválida al agregar
- **WHEN** se intenta agregar una cantidad cero, negativa o no entera
- **THEN** el sistema rechaza la operación y el carrito no cambia

#### Scenario: Variante inexistente
- **WHEN** se intenta agregar una variante que no existe
- **THEN** el sistema rechaza la operación con un error de variante inexistente

### Requirement: Cambiar cantidades y quitar líneas
El sistema SHALL permitir fijar la cantidad de una línea a un entero entre 1 y las existencias de la variante, quitar una línea y vaciar el carrito. Fijar la cantidad en cero MUST quitar la línea.

#### Scenario: Cambiar cantidad válida
- **WHEN** una línea tiene 1 unidad y se fija su cantidad en 3 con 5 en existencia
- **THEN** la línea queda con 3 unidades

#### Scenario: Cambiar cantidad por encima del stock
- **WHEN** se fija la cantidad de una línea en 6 y la variante tiene 5 en existencia
- **THEN** el sistema rechaza la operación con un error de stock insuficiente y la línea conserva su cantidad

#### Scenario: Cantidad cero quita la línea
- **WHEN** se fija la cantidad de una línea en cero
- **THEN** la línea desaparece del carrito

#### Scenario: Quitar una línea
- **WHEN** se quita una línea del carrito
- **THEN** el carrito ya no contiene esa variante y las demás líneas no cambian

#### Scenario: Vaciar el carrito
- **WHEN** se vacía un carrito con varias líneas
- **THEN** el carrito queda sin líneas

### Requirement: Resumen del carrito
El sistema SHALL calcular el resumen del carrito: por línea, producto, talla, color, precio unitario, cantidad e importe; y en total, el número de piezas y el subtotal en centavos. Cada línea MUST indicar si su cantidad sigue cubierta por las existencias actuales.

#### Scenario: Subtotal del carrito
- **WHEN** el carrito tiene 2 piezas de $450.00 y 1 de $699.00
- **THEN** el resumen indica 3 piezas y un subtotal de 159900 centavos

#### Scenario: Carrito vacío
- **WHEN** se pide el resumen de un carrito sin líneas
- **THEN** el resumen indica 0 piezas y subtotal 0

#### Scenario: Stock que bajó después de agregar
- **WHEN** una línea tiene 3 unidades y las existencias de la variante bajan a 2
- **THEN** el resumen marca esa línea como sin stock suficiente
