import type { OrderStatus, PrismaClient } from "@/generated/prisma/client";
import { CatalogError, isUniqueViolation, isValidPriceCents } from "@/lib/catalogo";

export type AdminDb = PrismaClient;

/** "450" | "450.5" | "1,200.50" → centavos. Lanza CatalogError si no es un precio válido. */
export function parsePesosToCents(input: string): number {
  const text = String(input ?? "").trim().replace(/^\$/, "").replace(/,(?=\d{3}(\D|$))/g, "");
  const m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(text);
  const cents = m ? Number(m[1]) * 100 + Number((m[2] ?? "").padEnd(2, "0")) : Number.NaN;
  if (!isValidPriceCents(cents) || !Number.isSafeInteger(cents)) {
    throw new CatalogError("El precio debe ser una cantidad en pesos mayor que cero, con hasta 2 decimales.");
  }
  return cents;
}

export type AdminProductRow = {
  id: number;
  name: string;
  slug: string;
  priceCents: number;
  category: string;
  variantCount: number;
  totalStock: number;
};

/** Todos los productos, incluidos los ocultos (sin variantes), del más reciente al más antiguo. */
export async function listAdminProducts(db: AdminDb): Promise<AdminProductRow[]> {
  const rows = await db.product.findMany({
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      priceCents: true,
      category: { select: { name: true } },
      variants: { select: { stock: true } },
    },
  });
  return rows.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    priceCents: p.priceCents,
    category: p.category.name,
    variantCount: p.variants.length,
    totalStock: p.variants.reduce((n, v) => n + v.stock, 0),
  }));
}

export type ProductUpdate = {
  name: string;
  slug: string;
  description: string;
  priceCents: number;
  categoryId: number;
  images: string[];
};

function requireText(value: string, field: string): string {
  const v = String(value ?? "").trim();
  if (!v) throw new CatalogError(`El campo "${field}" es obligatorio.`);
  return v;
}

/** Edita un producto con las mismas reglas que el alta; reemplaza la lista de imágenes. */
export async function updateProduct(db: AdminDb, id: number, input: ProductUpdate) {
  const name = requireText(input.name, "nombre");
  const slug = requireText(input.slug, "slug");
  if (!isValidPriceCents(input.priceCents)) {
    throw new CatalogError("El precio debe ser un número entero de centavos mayor que cero.");
  }
  const images = input.images.map((u) => u.trim()).filter(Boolean);
  try {
    return await db.$transaction(async (tx) => {
      await tx.productImage.deleteMany({ where: { productId: id } });
      return tx.product.update({
        where: { id },
        data: {
          name,
          slug,
          description: input.description.trim(),
          priceCents: input.priceCents,
          categoryId: input.categoryId,
          images: { create: images.map((url, position) => ({ url, position })) },
        },
      });
    });
  } catch (e) {
    if (isUniqueViolation(e)) throw new CatalogError(`Ya existe un producto con el slug "${slug}".`);
    throw e;
  }
}

/** Elimina el producto; variantes y carritos en cascada, los pedidos conservan su copia. */
export async function deleteProduct(db: AdminDb, id: number) {
  await db.product.delete({ where: { id } });
}

/** Elimina una variante; sale de los carritos y los pedidos conservan su copia. */
export async function deleteVariant(db: AdminDb, id: number) {
  await db.variant.delete({ where: { id } });
}

/** Pedidos del más reciente al más antiguo, opcionalmente filtrados por estado. */
export async function listOrders(db: AdminDb, status?: OrderStatus) {
  return db.order.findMany({
    where: status ? { status } : undefined,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    include: { items: { orderBy: { id: "asc" } } },
  });
}
