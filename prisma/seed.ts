import "dotenv/config";
import { db } from "../src/lib/db";
import { seedCatalog } from "../src/lib/catalogo/seed";
import { seedCoupons } from "../src/lib/descuentos";

// Datos de ejemplo del catálogo y cupones. Se puede correr varias veces sin duplicar datos.
async function main() {
  await seedCatalog(db);
  await seedCoupons(db);
  const [categorias, productos, variantes] = await Promise.all([
    db.category.count(),
    db.product.count(),
    db.variant.count(),
  ]);
  console.log(`Catálogo listo: ${categorias} categorías, ${productos} productos, ${variantes} variantes.`);
  console.log(`Cupones: ${await db.coupon.count()} (prueba BIENVENIDA10 o DESCUENTO100).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
