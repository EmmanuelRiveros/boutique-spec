import { db } from "@/lib/db";

// Deja las tablas vacías (hijos primero).
export async function resetDb() {
  await db.cartItem.deleteMany();
  await db.cart.deleteMany();
  await db.productImage.deleteMany();
  await db.variant.deleteMany();
  await db.product.deleteMany();
  await db.category.deleteMany();
}

export { db };
