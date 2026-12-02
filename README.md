# Boutique

Tienda de ropa y prendas construida con **desarrollo guiado por specs (SDD)** usando [OpenSpec](https://github.com/Fission-AI/OpenSpec). Nada se programa sin una spec acordada.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS 4
- Prisma 7 con adaptador libSQL: **SQLite en archivo** en local, **Turso** el día de la entrega (Vercel)
- Vitest para pruebas
- OpenSpec 2.x (skills para Claude Code en `.claude/skills/` y `.agents/skills/`)

## Arrancar en local (Windows)

Requisitos: Node.js 22.20 o superior y Git.

```powershell
npm install          # instala dependencias y genera el cliente de Prisma
copy .env.example .env
npm run dev          # http://localhost:3000
npm test             # pruebas
```

Para usar los comandos de OpenSpec en la terminal (opcional; Claude Code ya trae las skills):

```powershell
npm install -g @fission-ai/openspec@latest
openspec list
```

## Flujo de trabajo (por cada cambio)

| Paso | Skill | Resultado |
|---|---|---|
| 1. Explorar | `/openspec-explore` | Entender el problema, sin tocar código |
| 2. Proponer | `/openspec-propose <idea>` | `proposal.md`, `specs/`, `design.md`, `tasks.md` |
| 3. **Revisión del equipo** | — | Se aprueba la spec antes de programar |
| 4. Implementar | `/openspec-apply-change` | Código + pruebas por escenario |
| 5. Verificar | `/openspec-verify-change` | ¿El código cumple los escenarios? |
| 6. Archivar | `/openspec-archive-change` | La spec pasa a `openspec/specs/` + commit |

## Plan de cambios (completado)

| # | Cambio | Qué agrega | Spec viva |
|---|---|---|---|
| 1 | `catalogo-productos` | productos, categorías, variantes (talla + color, SKU), filtros | `openspec/specs/catalogo-productos/` |
| 2 | `inventario` | stock por variante; no vender sin stock (**MODIFIED** del catálogo) | `openspec/specs/inventario/` |
| 3 | `carrito` | agregar/quitar, cantidades, validar stock | `openspec/specs/carrito/` |
| 4 | `checkout-pedidos` | datos de envío, pago simulado, estados del pedido | `openspec/specs/checkout-pedidos/` |
| 5 | `panel-admin` | acceso por contraseña, CRUD de productos, stock y estados de pedidos | `openspec/specs/panel-admin/` |
| 6 | `descuentos` | cupones; **MODIFIED** de la spec archivada de checkout | `openspec/specs/descuentos/` |

## Probar la tienda

```powershell
npm run db:migrate   # crea dev.db
npm run db:seed      # catálogo y cupones de ejemplo
npm run dev
```

- Tienda: `/catalogo` → detalle → **Agregar al carrito** → `/carrito` → `/checkout` → pago simulado.
- Tarjeta de prueba: cualquier número de 16 dígitos se aprueba; `4000 0000 0000 0002` se rechaza.
- Cupones: `BIENVENIDA10` (10 %), `DESCUENTO100` ($100 desde $500), `VERANO2025` (vencido), `PAUSADO15` (inactivo).
- Panel: `/admin` con la contraseña de `ADMIN_PASSWORD` (en `.env`).

## Evidencia del proceso SDD

Cada cambio siguió el mismo ciclo y deja rastro en tres lugares:

**1. Specs vivas** (`openspec/specs/`) — la verdad actual del sistema:

| Capacidad | Requisitos | Escenarios WHEN/THEN |
|---|---:|---:|
| catalogo-productos | 14 | 33 |
| inventario | 6 | 19 |
| carrito | 4 | 17 |
| checkout-pedidos | 5 | 21 |
| panel-admin | 4 | 16 |
| descuentos | 4 | 12 |
| **Total** | **37** | **118** |

**2. Carpeta de archivo** (`openspec/changes/archive/`) — cada cambio terminado con su `proposal.md`, `design.md`, `tasks.md`, la spec delta y `REVISION.md` (aprobación del equipo antes de programar). Dos cambios modifican specs ya archivadas, que es como evoluciona una spec viva:

- `2026-12-02-inventario/specs/catalogo-productos/spec.md` — `RENAMED` + `MODIFIED`: la variante pasa a identificarse también por sus existencias y el seed carga stock.
- `2026-12-02-descuentos/specs/checkout-pedidos/spec.md` — `MODIFIED`: "Crear pedido desde el carrito" acepta cupón y el total pasa a ser subtotal − descuento; se conservan los escenarios anteriores y se agregan "Pedido con cupón" y "Cupón no aplicable no crea pedido".

**3. Historial de git** — por cada cambio, tres commits en orden: propuesta → implementación → archivo.

```
1bbd576 docs(openspec): propuesta del cambio inventario
45d1a49 feat(inventario): existencias por variante y validación de disponibilidad
e6a0de1 chore(openspec): archivar el cambio inventario
```

Ver todo con `git log --oneline`.

**Pruebas ligadas a escenarios**: en `tests/<capacidad>/`, cada `describe` es un `Requirement:` y cada `it` es un `Scenario:` con el mismo nombre que la spec, para rastrear spec → prueba con una búsqueda de texto. `npm test` ejecuta 124 pruebas (los 118 escenarios más pruebas auxiliares de formato y humo).

```powershell
npm test
openspec validate --all --strict
```

## Estructura

```
openspec/
  config.yaml          # contexto del proyecto: stack, convenciones, glosario, reglas
  specs/               # specs vigentes (la "verdad" del sistema)
  changes/             # cambios en curso
    archive/           # cambios terminados, con fecha
prisma/schema.prisma   # modelos (se agregan en cada cambio)
src/lib/db.ts          # cliente de base de datos
tests/                 # pruebas Vitest, ligadas a escenarios de las specs
```

## Despliegue (solo el día de entrega)

1. Crear una base en Turso y obtener URL (`libsql://...`) y token.
2. Aplicar el esquema a Turso.
3. En Vercel, importar el repo y definir `DATABASE_URL` y `DATABASE_AUTH_TOKEN`.
