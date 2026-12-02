# descuentos Specification

## Purpose

Define los cupones de descuento (porcentaje o monto fijo), cuándo son aplicables y cómo se calcula el descuento en centavos.

## Requirements

### Requirement: Cupones de descuento
El sistema SHALL registrar cupones con un código único, un tipo (porcentaje o monto fijo), un valor, un indicador de activo, una fecha de vencimiento opcional y un subtotal mínimo. Un cupón de porcentaje MUST tener un valor entero entre 1 y 100; uno de monto fijo MUST tener un valor entero de centavos mayor que cero. Los códigos MUST compararse sin distinguir mayúsculas, minúsculas ni espacios en los extremos.

#### Scenario: Registrar cupón válido
- **WHEN** se registra el cupón "bienvenida10" de 10 por ciento
- **THEN** el cupón queda guardado con el código "BIENVENIDA10"

#### Scenario: Valor de cupón inválido
- **WHEN** se intenta registrar un cupón de porcentaje con valor 0 o 150, o uno de monto fijo con valor negativo
- **THEN** el sistema rechaza el registro

#### Scenario: Código repetido
- **WHEN** se intenta registrar un cupón con un código que ya existe
- **THEN** el sistema rechaza el registro

### Requirement: Calcular el descuento
El sistema SHALL calcular el descuento de un cupón válido sobre el subtotal en centavos. Un cupón de porcentaje MUST descontar el porcentaje redondeado hacia abajo al centavo. Un cupón de monto fijo MUST descontar su valor sin exceder el subtotal.

#### Scenario: Descuento por porcentaje
- **WHEN** se aplica un cupón de 10 por ciento a un subtotal de 159900 centavos
- **THEN** el descuento es de 15990 centavos

#### Scenario: Redondeo del porcentaje
- **WHEN** se aplica un cupón de 15 por ciento a un subtotal de 999 centavos
- **THEN** el descuento es de 149 centavos

#### Scenario: Monto fijo mayor que el subtotal
- **WHEN** se aplica un cupón de 10000 centavos a un subtotal de 8000 centavos
- **THEN** el descuento es de 8000 centavos

#### Scenario: Código en minúsculas y con espacios
- **WHEN** se aplica el código " bienvenida10 " existiendo el cupón "BIENVENIDA10"
- **THEN** el sistema reconoce el cupón

### Requirement: Rechazar cupones no aplicables
El sistema SHALL rechazar con un mensaje en español un cupón inexistente, inactivo, vencido o aplicado a un subtotal menor que su subtotal mínimo.

#### Scenario: Cupón inexistente
- **WHEN** se aplica el código "NOEXISTE"
- **THEN** el sistema rechaza el cupón indicando que no existe

#### Scenario: Cupón inactivo
- **WHEN** se aplica un cupón desactivado
- **THEN** el sistema rechaza el cupón indicando que no está disponible

#### Scenario: Cupón vencido
- **WHEN** se aplica un cupón cuya fecha de vencimiento ya pasó
- **THEN** el sistema rechaza el cupón indicando que venció

#### Scenario: Subtotal menor al mínimo
- **WHEN** se aplica un cupón con subtotal mínimo de 50000 centavos a un subtotal de 45000 centavos
- **THEN** el sistema rechaza el cupón indicando el monto mínimo

### Requirement: Cupones de ejemplo
El proceso de datos de ejemplo SHALL cargar cupones de demostración (al menos uno de porcentaje, uno de monto fijo con mínimo, uno vencido y uno inactivo) y MUST poder ejecutarse varias veces sin duplicarlos.

#### Scenario: Carga repetida de cupones
- **WHEN** se cargan los cupones de ejemplo dos veces
- **THEN** existen los mismos cupones que tras la primera carga, sin duplicados
