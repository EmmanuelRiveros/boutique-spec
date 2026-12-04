/**
 * Datos del proceso SDD que muestra la portada en la exposición.
 * `tests/proyecto.test.ts` comprueba que coinciden con `openspec/`, para que no se desactualicen.
 */
export const REPO_URL = "https://github.com/EmmanuelRiveros/boutique-spec";

export type CambioSdd = {
  slug: string;
  titulo: string;
  resumen: string;
  /** Requisitos y escenarios de la spec viva que dejó el cambio. */
  requisitos: number;
  escenarios: number;
  /** Specs ya archivadas que el cambio modificó (sección MODIFIED). */
  modifica?: string;
};

export const CAMBIOS: CambioSdd[] = [
  {
    slug: "catalogo-productos",
    titulo: "Catálogo",
    resumen: "Categorías, productos y variantes de talla y color con SKU; listado con filtros.",
    requisitos: 14,
    escenarios: 33,
  },
  {
    slug: "inventario",
    titulo: "Inventario",
    resumen: "Existencias por variante y la regla de no vender piezas sin stock.",
    requisitos: 6,
    escenarios: 19,
    modifica: "catalogo-productos",
  },
  {
    slug: "carrito",
    titulo: "Carrito",
    resumen: "Agregar, cambiar y quitar piezas, siempre validado contra las existencias.",
    requisitos: 4,
    escenarios: 17,
  },
  {
    slug: "checkout-pedidos",
    titulo: "Checkout y pedidos",
    resumen: "Datos de envío, pedido atómico, pago simulado y estados del pedido.",
    requisitos: 5,
    escenarios: 21,
  },
  {
    slug: "panel-admin",
    titulo: "Panel de administración",
    resumen: "Acceso con contraseña, gestión de productos, existencias y pedidos.",
    requisitos: 4,
    escenarios: 16,
  },
  {
    slug: "descuentos",
    titulo: "Descuentos",
    resumen: "Cupones de porcentaje y monto fijo aplicados al confirmar el pedido.",
    requisitos: 4,
    escenarios: 12,
    modifica: "checkout-pedidos",
  },
];

export const PASOS_SDD = [
  { titulo: "Proponer", detalle: "proposal.md, design.md y tasks.md" },
  { titulo: "Especificar", detalle: "Requisitos con escenarios WHEN / THEN" },
  { titulo: "Revisar", detalle: "El equipo aprueba antes de programar" },
  { titulo: "Implementar", detalle: "Una prueba por escenario, luego el código" },
  { titulo: "Archivar", detalle: "La spec pasa a openspec/specs/" },
] as const;

export const TOTAL_PRUEBAS = 131;
