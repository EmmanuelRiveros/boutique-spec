import { beforeEach, describe, expect, it } from "vitest";
import { db, resetDb } from "../helpers/db";
import { crearVariante } from "../helpers/tienda";
import {
  CartError,
  addToCart,
  clearCart,
  getCartSummary,
  getOrCreateCart,
  removeFromCart,
  setCartItemQuantity,
} from "@/lib/carrito";

// Spec: carrito

beforeEach(resetDb);

async function lineas(cartId: number) {
  return db.cartItem.findMany({ where: { cartId }, select: { variantId: true, quantity: true }, orderBy: { id: "asc" } });
}

async function esperaError(p: Promise<unknown>, code: CartError["code"]) {
  const e = await p.then(
    () => null,
    (err: unknown) => err,
  );
  expect(e).toBeInstanceOf(CartError);
  expect((e as CartError).code).toBe(code);
}

describe("Requirement: Carrito por visitante", () => {
  it("Scenario: Primer acceso sin carrito", async () => {
    const cart = await getOrCreateCart(db, null);
    expect(cart.created).toBe(true);
    expect(cart.token).toMatch(/^[0-9a-f-]{36}$/);
    expect(await lineas(cart.id)).toEqual([]);
  });

  it("Scenario: Token existente", async () => {
    const v = await crearVariante();
    const original = await getOrCreateCart(db);
    await addToCart(db, original.id, v, 1);
    const again = await getOrCreateCart(db, original.token);
    expect(again.created).toBe(false);
    expect(again.id).toBe(original.id);
    expect(await lineas(again.id)).toEqual([{ variantId: v, quantity: 1 }]);
  });

  it("Scenario: Token desconocido", async () => {
    const cart = await getOrCreateCart(db, "no-existe");
    expect(cart.created).toBe(true);
    expect(cart.token).not.toBe("no-existe");
    expect(await lineas(cart.id)).toEqual([]);
  });
});

describe("Requirement: Agregar variantes al carrito", () => {
  it("Scenario: Agregar variante con stock", async () => {
    const v = await crearVariante({ stock: 5 });
    const { id } = await getOrCreateCart(db);
    await addToCart(db, id, v, 2);
    expect(await lineas(id)).toEqual([{ variantId: v, quantity: 2 }]);
    expect((await db.variant.findUnique({ where: { id: v } }))!.stock).toBe(5);
  });

  it("Scenario: Agregar la misma variante otra vez", async () => {
    const v = await crearVariante({ stock: 5 });
    const { id } = await getOrCreateCart(db);
    await addToCart(db, id, v, 2);
    await addToCart(db, id, v, 1);
    expect(await lineas(id)).toEqual([{ variantId: v, quantity: 3 }]);
  });

  it("Scenario: Stock insuficiente al agregar", async () => {
    const v = await crearVariante({ stock: 5 });
    const { id } = await getOrCreateCart(db);
    await addToCart(db, id, v, 4);
    await esperaError(addToCart(db, id, v, 2), "STOCK_INSUFICIENTE");
    expect(await lineas(id)).toEqual([{ variantId: v, quantity: 4 }]);
  });

  it("Scenario: Variante agotada", async () => {
    const v = await crearVariante({ stock: 0 });
    const { id } = await getOrCreateCart(db);
    await esperaError(addToCart(db, id, v, 1), "STOCK_INSUFICIENTE");
    expect(await lineas(id)).toEqual([]);
  });

  it("Scenario: Cantidad inválida al agregar", async () => {
    const v = await crearVariante({ stock: 5 });
    const { id } = await getOrCreateCart(db);
    for (const q of [0, -1, 1.5, Number.NaN]) await esperaError(addToCart(db, id, v, q), "CANTIDAD_INVALIDA");
    expect(await lineas(id)).toEqual([]);
  });

  it("Scenario: Variante inexistente", async () => {
    const { id } = await getOrCreateCart(db);
    await esperaError(addToCart(db, id, 999999, 1), "VARIANTE_INEXISTENTE");
  });
});

describe("Requirement: Cambiar cantidades y quitar líneas", () => {
  it("Scenario: Cambiar cantidad válida", async () => {
    const v = await crearVariante({ stock: 5 });
    const { id } = await getOrCreateCart(db);
    await addToCart(db, id, v, 1);
    await setCartItemQuantity(db, id, v, 3);
    expect(await lineas(id)).toEqual([{ variantId: v, quantity: 3 }]);
  });

  it("Scenario: Cambiar cantidad por encima del stock", async () => {
    const v = await crearVariante({ stock: 5 });
    const { id } = await getOrCreateCart(db);
    await addToCart(db, id, v, 2);
    await esperaError(setCartItemQuantity(db, id, v, 6), "STOCK_INSUFICIENTE");
    expect(await lineas(id)).toEqual([{ variantId: v, quantity: 2 }]);
  });

  it("Scenario: Cantidad cero quita la línea", async () => {
    const v = await crearVariante({ stock: 5 });
    const { id } = await getOrCreateCart(db);
    await addToCart(db, id, v, 2);
    await setCartItemQuantity(db, id, v, 0);
    expect(await lineas(id)).toEqual([]);
  });

  it("Scenario: Quitar una línea", async () => {
    const a = await crearVariante();
    const b = await crearVariante();
    const { id } = await getOrCreateCart(db);
    await addToCart(db, id, a, 1);
    await addToCart(db, id, b, 2);
    await removeFromCart(db, id, a);
    expect(await lineas(id)).toEqual([{ variantId: b, quantity: 2 }]);
  });

  it("Scenario: Vaciar el carrito", async () => {
    const a = await crearVariante();
    const b = await crearVariante();
    const { id } = await getOrCreateCart(db);
    await addToCart(db, id, a, 1);
    await addToCart(db, id, b, 2);
    await clearCart(db, id);
    expect(await lineas(id)).toEqual([]);
  });
});

describe("Requirement: Resumen del carrito", () => {
  it("Scenario: Subtotal del carrito", async () => {
    const a = await crearVariante({ priceCents: 45000 });
    const b = await crearVariante({ priceCents: 69900 });
    const { id } = await getOrCreateCart(db);
    await addToCart(db, id, a, 2);
    await addToCart(db, id, b, 1);
    const s = await getCartSummary(db, id);
    expect(s.itemCount).toBe(3);
    expect(s.subtotalCents).toBe(159900);
    expect(s.lines.map((l) => l.lineTotalCents)).toEqual([90000, 69900]);
    expect(s.lines[0]).toMatchObject({ size: "M", color: "Negro", unitPriceCents: 45000, stockSuficiente: true });
  });

  it("Scenario: Carrito vacío", async () => {
    const { id } = await getOrCreateCart(db);
    expect(await getCartSummary(db, id)).toEqual({ lines: [], itemCount: 0, subtotalCents: 0 });
  });

  it("Scenario: Stock que bajó después de agregar", async () => {
    const v = await crearVariante({ stock: 5 });
    const { id } = await getOrCreateCart(db);
    await addToCart(db, id, v, 3);
    await db.variant.update({ where: { id: v }, data: { stock: 2 } });
    const [line] = (await getCartSummary(db, id)).lines;
    expect(line.stockSuficiente).toBe(false);
    expect(line.stock).toBe(2);
  });
});
