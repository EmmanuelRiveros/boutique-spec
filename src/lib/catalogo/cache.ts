import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";
import { getProductBySlug } from "./consultas";

/** Etiqueta de caché del catálogo; panel-admin la invalidará con revalidateTag. */
export const CATALOG_CACHE_TAG = "catalogo";

/**
 * Detalle de producto con caché. Así la página puede llamar a notFound()
 * antes de empezar el streaming y responder con un 404 real.
 */
export async function getCachedProduct(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_CACHE_TAG);
  return getProductBySlug(db, slug);
}

/** Slugs de productos visibles, para generateStaticParams. */
export async function getCachedProductSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_CACHE_TAG);
  const rows = await db.product.findMany({
    where: { variants: { some: {} } },
    select: { slug: true },
  });
  return rows.map((r) => r.slug);
}

export type HomeShowcase = {
  categories: { slug: string; name: string; productCount: number; imageUrl: string | null }[];
  featured: { slug: string; name: string; priceCents: number; category: string; imageUrl: string | null }[];
};

/** Datos de la portada: categorías con portada y los productos más recientes. */
export async function getCachedHomeShowcase(): Promise<HomeShowcase> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_CACHE_TAG);
  const visible = { variants: { some: {} } };
  const firstImage = { orderBy: { position: "asc" as const }, take: 1, select: { url: true } };
  const [categories, featured] = await Promise.all([
    db.category.findMany({
      where: { products: { some: visible } },
      orderBy: { name: "asc" },
      select: {
        slug: true,
        name: true,
        products: {
          where: visible,
          orderBy: { id: "asc" },
          select: { images: firstImage },
        },
      },
    }),
    db.product.findMany({
      where: visible,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 4,
      select: { slug: true, name: true, priceCents: true, category: { select: { name: true } }, images: firstImage },
    }),
  ]);
  return {
    categories: categories.map((c) => ({
      slug: c.slug,
      name: c.name,
      productCount: c.products.length,
      imageUrl: c.products[0]?.images[0]?.url ?? null,
    })),
    featured: featured.map((p) => ({
      slug: p.slug,
      name: p.name,
      priceCents: p.priceCents,
      category: p.category.name,
      imageUrl: p.images[0]?.url ?? null,
    })),
  };
}
