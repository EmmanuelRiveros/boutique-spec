import { beforeEach, describe, expect, it } from "vitest";
import { db, resetDb } from "../helpers/db";
import { ENVIO, crearVariante } from "../helpers/tienda";
import { CatalogError, createCategory, createProduct, createVariant } from "@/lib/catalogo";
import { InventoryError, setVariantStock } from "@/lib/inventario";
import { addToCart, getOrCreateCart } from "@/lib/carrito";
import { OrderError, changeOrderStatus, payOrder, placeOrder } from "@/lib/pedidos";
import {
  adminSessionToken,
  deleteProduct,
  deleteVariant,
  isValidAdminSession,
  listAdminProducts,
  listOrders,
  loginAdmin,
  parsePesosToCents,
  updateProduct,
} from "@/lib/admin";

// Spec: panel-admin

const SECRETO = "clave-de-prueba";

beforeEach(resetDb);

async function producto(slug = "blusa") {
  const cat = await createCategory(db, { name: `Cat ${slug}`, slug: `cat-${slug}` });
  return createProduct(db, { name: "Blusa", slug, description: "Desc", priceCents: 45000, categoryId: cat.id });
}

async function pedido(variantId: number) {
  const cart = await getOrCreateCart(db);
  await addToCart(db, cart.id, variantId, 1);
  return placeOrder(db, cart.id, ENVIO);
}

describe("Requirement: Acceso de administrador", () => {
  it("Scenario: Contraseña correcta", () => {
    const token = loginAdmin(SECRETO, SECRETO);
    expect(token).not.toBeNull();
    expect(isValidAdminSession(token, SECRETO)).toBe(true);
  });

  it("Scenario: Contraseña incorrecta", () => {
    expect(loginAdmin("otra", SECRETO)).toBeNull();
  });

  it("Scenario: Sin sesión o con token falsificado", () => {
    expect(isValidAdminSession(undefined, SECRETO)).toBe(false);
    expect(isValidAdminSession("a".repeat(64), SECRETO)).toBe(false);
    expect(isValidAdminSession(adminSessionToken("otra-clave"), SECRETO)).toBe(false);
  });

  it("Scenario: Panel sin contraseña configurada", () => {
    expect(loginAdmin("", "")).toBeNull();
    expect(isValidAdminSession("", "")).toBe(false);
  });
});

describe("Requirement: Gestión de productos", () => {
  it("Scenario: Crear producto con precio en pesos", async () => {
    const cat = await createCategory(db, { name: "Blusas", slug: "blusas" });
    const p = await createProduct(db, {
      name: "Blusa",
      slug: "blusa",
      description: "",
      priceCents: parsePesosToCents("450.50"),
      categoryId: cat.id,
    });
    expect(p.priceCents).toBe(45050);
    expect(parsePesosToCents("1,200")).toBe(120000);
    expect(parsePesosToCents("99.9")).toBe(9990);
  });

  it("Scenario: Precio inválido", () => {
    for (const v of ["abc", "0", "-10", "12.345", ""]) expect(() => parsePesosToCents(v)).toThrow(CatalogError);
  });

  it("Scenario: Editar producto", async () => {
    const p = await producto();
    await updateProduct(db, p.id, {
      name: "Blusa nueva",
      slug: "blusa",
      description: "Otra descripción",
      priceCents: 50000,
      categoryId: p.categoryId,
      images: ["https://example.test/a.jpg"],
    });
    const r = await db.product.findUniqueOrThrow({ where: { id: p.id }, include: { images: true } });
    expect(r).toMatchObject({ name: "Blusa nueva", description: "Otra descripción", priceCents: 50000 });
    expect(r.images.map((i) => i.url)).toEqual(["https://example.test/a.jpg"]);
  });

  it("Scenario: Slug duplicado al editar", async () => {
    await producto("ocupado");
    const p = await producto("libre");
    await expect(
      updateProduct(db, p.id, { name: "X", slug: "ocupado", description: "", priceCents: 100, categoryId: p.categoryId, images: [] }),
    ).rejects.toThrow(CatalogError);
    expect((await db.product.findUniqueOrThrow({ where: { id: p.id } })).slug).toBe("libre");
  });

  it("Scenario: Listado incluye productos ocultos", async () => {
    const p = await producto("sin-variantes");
    const rows = await listAdminProducts(db);
    expect(rows).toEqual([expect.objectContaining({ id: p.id, variantCount: 0, totalStock: 0 })]);
  });

  it("Scenario: Eliminar producto con pedidos", async () => {
    const v = await crearVariante({ priceCents: 45000, name: "Blusa de lino" });
    const order = await pedido(v);
    const { productId } = await db.variant.findUniqueOrThrow({ where: { id: v } });

    await deleteProduct(db, productId);

    expect(await db.product.findUnique({ where: { id: productId } })).toBeNull();
    expect(await db.variant.findUnique({ where: { id: v } })).toBeNull();
    const items = await db.orderItem.findMany({ where: { orderId: order.id } });
    expect(items).toEqual([
      expect.objectContaining({ variantId: null, productName: "Blusa de lino", size: "M", color: "Negro", unitPriceCents: 45000 }),
    ]);
  });
});

describe("Requirement: Gestión de variantes y existencias", () => {
  it("Scenario: Agregar variante con existencias", async () => {
    const p = await producto();
    await createVariant(db, { productId: p.id, size: "G", color: "Verde", sku: "BLU-G-VER", stock: 4 });
    const vs = await db.variant.findMany({ where: { productId: p.id } });
    expect(vs).toEqual([expect.objectContaining({ size: "G", color: "Verde", stock: 4 })]);
  });

  it("Scenario: Fijar existencias inválidas", async () => {
    const v = await crearVariante({ stock: 5 });
    await expect(setVariantStock(db, v, -3)).rejects.toThrow(InventoryError);
    expect((await db.variant.findUniqueOrThrow({ where: { id: v } })).stock).toBe(5);
  });

  it("Scenario: Eliminar variante en carritos", async () => {
    const v = await crearVariante();
    const cart = await getOrCreateCart(db);
    await addToCart(db, cart.id, v, 1);
    await deleteVariant(db, v);
    expect(await db.variant.findUnique({ where: { id: v } })).toBeNull();
    expect(await db.cartItem.count({ where: { cartId: cart.id } })).toBe(0);
  });
});

describe("Requirement: Gestión de pedidos", () => {
  it("Scenario: Filtrar pedidos por estado", async () => {
    const pendiente = await pedido(await crearVariante());
    const pagado = await pedido(await crearVariante());
    await payOrder(db, pagado.publicId, "4242424242424242");

    expect((await listOrders(db, "PAGADO")).map((o) => o.id)).toEqual([pagado.id]);
    expect((await listOrders(db)).map((o) => o.id)).toEqual([pagado.id, pendiente.id]);
  });

  it("Scenario: Marcar pedido como enviado", async () => {
    const o = await pedido(await crearVariante());
    await payOrder(db, o.publicId, "4242424242424242");
    expect((await changeOrderStatus(db, o.id, "ENVIADO")).status).toBe("ENVIADO");
  });

  it("Scenario: Cambio de estado no permitido desde el panel", async () => {
    const o = await pedido(await crearVariante());
    const e = await changeOrderStatus(db, o.id, "ENVIADO").catch((err: unknown) => err);
    expect(e).toBeInstanceOf(OrderError);
    expect((e as OrderError).code).toBe("TRANSICION_INVALIDA");
  });
});
