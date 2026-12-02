import { randomUUID } from "node:crypto";
import type { PrismaClient } from "@/generated/prisma/client";
import { CartError } from "./errors";

/** Cliente de BD que reciben las funciones del carrito. */
export type CartDb = Pick<PrismaClient, "cart" | "cartItem" | "variant">;

/** Nombre de la cookie que guarda el token del carrito. */
export const CART_COOKIE = "carrito";

const isInt = (v: unknown): v is number => typeof v === "number" && Number.isSafeInteger(v);

function requirePositive(quantity: unknown): number {
  if (!isInt(quantity) || quantity <= 0) {
    throw new CartError("CANTIDAD_INVALIDA", "La cantidad debe ser un número entero mayor que cero.");
  }
  return quantity;
}

async function variantStock(db: CartDb, variantId: number) {
  const v = await db.variant.findUnique({
    where: { id: variantId },
    select: { stock: true, sku: true },
  });
  if (!v) throw new CartError("VARIANTE_INEXISTENTE", `La variante ${variantId} no existe.`);
  return v;
}

function insufficient(stock: number, wanted: number): CartError {
  return new CartError(
    "STOCK_INSUFICIENTE",
    stock === 0
      ? "Esta variante está agotada."
      : `Solo hay ${stock} ${stock === 1 ? "unidad" : "unidades"} disponibles y pediste ${wanted}.`,
  );
}

/** Devuelve el carrito del token o crea uno vacío con un token nuevo. */
export async function getOrCreateCart(db: CartDb, token?: string | null) {
  if (token) {
    const cart = await db.cart.findUnique({ where: { token }, select: { id: true, token: true } });
    if (cart) return { ...cart, created: false };
  }
  const cart = await db.cart.create({ data: { token: randomUUID() }, select: { id: true, token: true } });
  return { ...cart, created: true };
}

/** Busca el carrito de un token sin crear nada (para renderizar). */
export async function findCartByToken(db: CartDb, token: string | null | undefined) {
  if (!token) return null;
  return db.cart.findUnique({ where: { token }, select: { id: true, token: true } });
}

/** Agrega unidades de una variante; si ya está, suma. Valida contra el stock sin descontarlo. */
export async function addToCart(db: CartDb, cartId: number, variantId: number, quantity: number) {
  const q = requirePositive(quantity);
  const { stock } = await variantStock(db, variantId);
  const line = await db.cartItem.findUnique({
    where: { cartId_variantId: { cartId, variantId } },
    select: { quantity: true },
  });
  const total = (line?.quantity ?? 0) + q;
  if (total > stock) throw insufficient(stock, total);
  return db.cartItem.upsert({
    where: { cartId_variantId: { cartId, variantId } },
    create: { cartId, variantId, quantity: total },
    update: { quantity: total },
  });
}

/** Fija la cantidad de una línea; 0 la quita. */
export async function setCartItemQuantity(db: CartDb, cartId: number, variantId: number, quantity: number) {
  if (!isInt(quantity) || quantity < 0) {
    throw new CartError("CANTIDAD_INVALIDA", "La cantidad debe ser un número entero mayor o igual a cero.");
  }
  if (quantity === 0) return removeFromCart(db, cartId, variantId);
  const { stock } = await variantStock(db, variantId);
  if (quantity > stock) throw insufficient(stock, quantity);
  await db.cartItem.upsert({
    where: { cartId_variantId: { cartId, variantId } },
    create: { cartId, variantId, quantity },
    update: { quantity },
  });
}

export async function removeFromCart(db: CartDb, cartId: number, variantId: number) {
  await db.cartItem.deleteMany({ where: { cartId, variantId } });
}

export async function clearCart(db: CartDb, cartId: number) {
  await db.cartItem.deleteMany({ where: { cartId } });
}

export type CartLine = {
  variantId: number;
  sku: string;
  productName: string;
  productSlug: string;
  size: string;
  color: string;
  imageUrl: string | null;
  unitPriceCents: number;
  quantity: number;
  lineTotalCents: number;
  stock: number;
  stockSuficiente: boolean;
};

export type CartSummary = { lines: CartLine[]; itemCount: number; subtotalCents: number };

/** Líneas, piezas y subtotal (centavos) del carrito. */
export async function getCartSummary(db: CartDb, cartId: number): Promise<CartSummary> {
  const items = await db.cartItem.findMany({
    where: { cartId },
    orderBy: { id: "asc" },
    select: {
      quantity: true,
      variant: {
        select: {
          id: true,
          sku: true,
          size: true,
          color: true,
          stock: true,
          product: {
            select: {
              name: true,
              slug: true,
              priceCents: true,
              images: { orderBy: { position: "asc" }, take: 1, select: { url: true } },
            },
          },
        },
      },
    },
  });
  const lines = items.map(({ quantity, variant: v }): CartLine => ({
    variantId: v.id,
    sku: v.sku,
    productName: v.product.name,
    productSlug: v.product.slug,
    size: v.size,
    color: v.color,
    imageUrl: v.product.images[0]?.url ?? null,
    unitPriceCents: v.product.priceCents,
    quantity,
    lineTotalCents: v.product.priceCents * quantity,
    stock: v.stock,
    stockSuficiente: quantity <= v.stock,
  }));
  return {
    lines,
    itemCount: lines.reduce((n, l) => n + l.quantity, 0),
    subtotalCents: lines.reduce((n, l) => n + l.lineTotalCents, 0),
  };
}
