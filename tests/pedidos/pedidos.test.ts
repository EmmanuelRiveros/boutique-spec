import { beforeEach, describe, expect, it } from "vitest";
import { db, resetDb } from "../helpers/db";
import { ENVIO, crearVariante } from "../helpers/tienda";
import { addToCart, getOrCreateCart } from "@/lib/carrito";
import { seedCoupons } from "@/lib/descuentos";
import {
  OrderError,
  changeOrderStatus,
  getOrderByPublicId,
  payOrder,
  placeOrder,
  validateShipping,
} from "@/lib/pedidos";

// Spec: checkout-pedidos

beforeEach(resetDb);

const stock = async (id: number) => (await db.variant.findUniqueOrThrow({ where: { id } })).stock;
const lineas = (cartId: number) => db.cartItem.count({ where: { cartId } });

async function esperaError(p: Promise<unknown>, code: OrderError["code"]): Promise<OrderError> {
  const e = await p.then(
    () => null,
    (err: unknown) => err,
  );
  expect(e).toBeInstanceOf(OrderError);
  expect((e as OrderError).code).toBe(code);
  return e as OrderError;
}

/** Carrito con `qty` piezas de una variante nueva. */
async function carritoCon(qty: number, opts: { stock?: number; priceCents?: number; name?: string } = {}) {
  const v = await crearVariante({ stock: opts.stock ?? 5, priceCents: opts.priceCents, name: opts.name });
  const cart = await getOrCreateCart(db);
  await addToCart(db, cart.id, v, qty);
  return { cartId: cart.id, variantId: v };
}

async function pedidoPagado(qty = 2, stockInicial = 5) {
  const { cartId, variantId } = await carritoCon(qty, { stock: stockInicial });
  const order = await placeOrder(db, cartId, ENVIO);
  await payOrder(db, order.publicId, "4242 4242 4242 4242");
  return { order, variantId };
}

describe("Requirement: Datos de envío", () => {
  it("Scenario: Datos de envío válidos", () => {
    const r = validateShipping({ ...ENVIO, customerName: "  Ana   López ", phone: "55 1234 5678" });
    expect(r).toEqual({ ok: true, data: { ...ENVIO, customerName: "Ana López" } });
  });

  it("Scenario: Campos obligatorios vacíos", () => {
    const r = validateShipping({ ...ENVIO, customerName: "", city: "   " });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(["city", "customerName"]);
  });

  it("Scenario: Correo inválido", () => {
    const r = validateShipping({ ...ENVIO, email: "ana@correo" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors)).toEqual(["email"]);
  });

  it("Scenario: Teléfono o código postal inválidos", () => {
    const r = validateShipping({ ...ENVIO, phone: "55123456", postalCode: "1234A" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(["phone", "postalCode"]);
  });
});

describe("Requirement: Crear pedido desde el carrito", () => {
  it("Scenario: Pedido creado", async () => {
    const a = await crearVariante({ stock: 5, priceCents: 45000 });
    const b = await crearVariante({ stock: 1, priceCents: 69900 });
    const cart = await getOrCreateCart(db);
    await addToCart(db, cart.id, a, 2);
    await addToCart(db, cart.id, b, 1);

    const order = await placeOrder(db, cart.id, ENVIO);
    const guardado = await getOrderByPublicId(db, order.publicId);
    expect(guardado!.status).toBe("PENDIENTE");
    expect(guardado!.items).toHaveLength(2);
    expect(guardado!.subtotalCents).toBe(159900);
    expect(guardado!.discountCents).toBe(0);
    expect(guardado!.couponCode).toBeNull();
    expect(guardado!.totalCents).toBe(159900);
    expect(await stock(a)).toBe(3);
    expect(await stock(b)).toBe(0);
    expect(await lineas(cart.id)).toBe(0);
  });

  it("Scenario: Pedido con cupón", async () => {
    await seedCoupons(db);
    const a = await crearVariante({ stock: 5, priceCents: 45000 });
    const b = await crearVariante({ stock: 1, priceCents: 69900 });
    const cart = await getOrCreateCart(db);
    await addToCart(db, cart.id, a, 2);
    await addToCart(db, cart.id, b, 1);

    const order = await placeOrder(db, cart.id, ENVIO, " bienvenida10 ");
    expect(order).toMatchObject({ subtotalCents: 159900, couponCode: "BIENVENIDA10", discountCents: 15990, totalCents: 143910 });
  });

  it("Scenario: Cupón no aplicable no crea pedido", async () => {
    await seedCoupons(db);
    const { cartId, variantId } = await carritoCon(1);
    const e = await esperaError(placeOrder(db, cartId, ENVIO, "VERANO2025"), "CUPON_INVALIDO");
    expect(e.message).toContain("venció");
    expect(e.fieldErrors).toHaveProperty("coupon");
    expect(await db.order.count()).toBe(0);
    expect(await stock(variantId)).toBe(5);
    expect(await lineas(cartId)).toBe(1);
  });

  it("Scenario: Carrito vacío", async () => {
    const cart = await getOrCreateCart(db);
    await esperaError(placeOrder(db, cart.id, ENVIO), "CARRITO_VACIO");
    expect(await db.order.count()).toBe(0);
  });

  it("Scenario: Stock insuficiente al confirmar", async () => {
    const otra = await crearVariante({ stock: 4 });
    const { cartId, variantId } = await carritoCon(3, { stock: 5, name: "Blusa de lino" });
    await addToCart(db, cartId, otra, 1);
    await db.variant.update({ where: { id: variantId }, data: { stock: 2 } });

    const e = await esperaError(placeOrder(db, cartId, ENVIO), "STOCK_INSUFICIENTE");
    expect(e.message).toContain("Blusa de lino");
    expect(await db.order.count()).toBe(0);
    expect(await stock(variantId)).toBe(2);
    expect(await stock(otra)).toBe(4);
    expect(await lineas(cartId)).toBe(2);
  });

  it("Scenario: Datos de envío inválidos no crean pedido", async () => {
    const { cartId, variantId } = await carritoCon(1);
    const e = await esperaError(placeOrder(db, cartId, { ...ENVIO, email: "x" }), "DATOS_INVALIDOS");
    expect(e.fieldErrors).toHaveProperty("email");
    expect(await db.order.count()).toBe(0);
    expect(await stock(variantId)).toBe(5);
    expect(await lineas(cartId)).toBe(1);
  });

  it("Scenario: El pedido conserva los datos de la compra", async () => {
    const { cartId, variantId } = await carritoCon(2, { priceCents: 45000 });
    const order = await placeOrder(db, cartId, ENVIO);
    const { productId } = await db.variant.findUniqueOrThrow({ where: { id: variantId } });
    await db.product.update({ where: { id: productId }, data: { priceCents: 99900 } });

    const guardado = await getOrderByPublicId(db, order.publicId);
    expect(guardado!.items[0]).toMatchObject({ unitPriceCents: 45000, quantity: 2, lineTotalCents: 90000 });
    expect(guardado!.totalCents).toBe(90000);
  });
});

describe("Requirement: Pago simulado", () => {
  it("Scenario: Pago aprobado", async () => {
    const { cartId } = await carritoCon(1);
    const order = await placeOrder(db, cartId, ENVIO);
    const pagado = await payOrder(db, order.publicId, "4242 4242 4242 4242");
    expect(pagado.status).toBe("PAGADO");
    expect(pagado.paidAt).toBeInstanceOf(Date);
  });

  it("Scenario: Pago rechazado", async () => {
    const { cartId } = await carritoCon(1);
    const order = await placeOrder(db, cartId, ENVIO);
    await esperaError(payOrder(db, order.publicId, "4000 0000 0000 0002"), "PAGO_RECHAZADO");
    expect((await getOrderByPublicId(db, order.publicId))!.status).toBe("PENDIENTE");
  });

  it("Scenario: Tarjeta con formato inválido", async () => {
    const { cartId } = await carritoCon(1);
    const order = await placeOrder(db, cartId, ENVIO);
    await esperaError(payOrder(db, order.publicId, "4242 4242"), "DATOS_INVALIDOS");
    expect((await getOrderByPublicId(db, order.publicId))!.status).toBe("PENDIENTE");
  });

  it("Scenario: Pagar un pedido que no está pendiente", async () => {
    const { order } = await pedidoPagado();
    await esperaError(payOrder(db, order.publicId, "4242424242424242"), "TRANSICION_INVALIDA");
  });
});

describe("Requirement: Estados del pedido", () => {
  it("Scenario: Avance normal del pedido", async () => {
    const { order } = await pedidoPagado();
    await changeOrderStatus(db, order.id, "ENVIADO");
    const final = await changeOrderStatus(db, order.id, "ENTREGADO");
    expect(final.status).toBe("ENTREGADO");
  });

  it("Scenario: Transición no permitida", async () => {
    const { cartId } = await carritoCon(1);
    const order = await placeOrder(db, cartId, ENVIO);
    await esperaError(changeOrderStatus(db, order.id, "ENTREGADO"), "TRANSICION_INVALIDA");
    expect((await db.order.findUniqueOrThrow({ where: { id: order.id } })).status).toBe("PENDIENTE");
  });

  it("Scenario: Cancelar devuelve las existencias", async () => {
    const { order, variantId } = await pedidoPagado(2, 5);
    expect(await stock(variantId)).toBe(3);
    const cancelado = await changeOrderStatus(db, order.id, "CANCELADO");
    expect(cancelado.status).toBe("CANCELADO");
    expect(await stock(variantId)).toBe(5);
  });

  it("Scenario: Pedido en estado final", async () => {
    const { order, variantId } = await pedidoPagado();
    await changeOrderStatus(db, order.id, "ENVIADO");
    await changeOrderStatus(db, order.id, "ENTREGADO");
    await esperaError(changeOrderStatus(db, order.id, "CANCELADO"), "TRANSICION_INVALIDA");
    expect((await db.order.findUniqueOrThrow({ where: { id: order.id } })).status).toBe("ENTREGADO");
    expect(await stock(variantId)).toBe(3);
  });
});

describe("Requirement: Consulta del pedido", () => {
  it("Scenario: Consultar pedido existente", async () => {
    const { cartId } = await carritoCon(2, { priceCents: 45000 });
    const order = await placeOrder(db, cartId, ENVIO);
    const r = await getOrderByPublicId(db, order.publicId);
    expect(r).toMatchObject({ ...ENVIO, status: "PENDIENTE", subtotalCents: 90000, discountCents: 0, totalCents: 90000 });
    expect(r!.items).toHaveLength(1);
    expect(order.publicId).toMatch(/^[0-9a-f-]{36}$/);
  });

  it("Scenario: Identificador desconocido", async () => {
    expect(await getOrderByPublicId(db, "no-existe")).toBeNull();
  });
});
