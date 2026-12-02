import { db } from "./db";
import { createCategory, createProduct, createVariant } from "@/lib/catalogo";

let n = 0;

/** Crea un producto con una variante y devuelve el id de la variante. Útil para carrito y checkout. */
export async function crearVariante(opts: { priceCents?: number; stock?: number; name?: string } = {}) {
  n += 1;
  const slug = `prenda-${n}-${Date.now()}`;
  const category =
    (await db.category.findUnique({ where: { slug: "pruebas" } })) ??
    (await createCategory(db, { name: "Pruebas", slug: "pruebas" }));
  const product = await createProduct(db, {
    name: opts.name ?? `Prenda ${n}`,
    slug,
    description: "Prenda de prueba",
    priceCents: opts.priceCents ?? 45000,
    categoryId: category.id,
    images: [`https://example.test/${slug}.jpg`],
  });
  const variant = await createVariant(db, {
    productId: product.id,
    size: "M",
    color: "Negro",
    sku: `${slug}-M-NEG`,
    stock: opts.stock ?? 5,
  });
  return variant.id;
}

/** Datos de envío válidos para pruebas de checkout. */
export const ENVIO = {
  customerName: "Ana López",
  email: "ana@correo.mx",
  phone: "5512345678",
  street: "Av. Juárez 10",
  city: "Puebla",
  state: "Puebla",
  postalCode: "72000",
};
