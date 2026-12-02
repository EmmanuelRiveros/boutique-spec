import { randomUUID } from "node:crypto";
import type { OrderStatus, PrismaClient } from "@/generated/prisma/client";
import { OrderError } from "./errors";
import { validateShipping, type ShippingField } from "./envio";
import { STATUS_LABEL, canTransition } from "./estados";
import { DiscountError, normalizeCouponCode, validateCoupon } from "@/lib/descuentos";

/** Los pedidos necesitan transacciones: reciben el cliente completo. */
export type OrdersDb = PrismaClient;

/** Tarjeta de prueba que el pago simulado siempre rechaza. */
export const DECLINED_CARD = "4000000000000002";

/**
 * Crea el pedido desde el carrito en una transacción: descuenta stock (condicional, nunca negativo),
 * valida el cupón opcional, guarda la copia de cada línea y vacía el carrito. Si algo falla, no cambia nada.
 */
export async function placeOrder(
  db: OrdersDb,
  cartId: number,
  shippingInput: Partial<Record<ShippingField, unknown>>,
  couponCode?: string | null,
) {
  const shipping = validateShipping(shippingInput);
  if (!shipping.ok) {
    throw new OrderError("DATOS_INVALIDOS", "Revisa los datos de envío.", shipping.errors);
  }

  return db.$transaction(async (tx) => {
    const items = await tx.cartItem.findMany({
      where: { cartId },
      orderBy: { id: "asc" },
      select: {
        quantity: true,
        variant: {
          select: { id: true, sku: true, size: true, color: true, product: { select: { name: true, priceCents: true } } },
        },
      },
    });
    if (items.length === 0) throw new OrderError("CARRITO_VACIO", "Tu carrito está vacío.");

    // El cupón se valida antes de tocar existencias.
    const subtotalCents = items.reduce((n, i) => n + i.variant.product.priceCents * i.quantity, 0);
    let coupon: { code: string; discountCents: number } | null = null;
    if (normalizeCouponCode(couponCode)) {
      try {
        coupon = await validateCoupon(tx, couponCode, subtotalCents);
      } catch (e) {
        if (e instanceof DiscountError) throw new OrderError("CUPON_INVALIDO", e.message, { coupon: e.message });
        throw e;
      }
    }

    for (const { quantity, variant } of items) {
      const { count } = await tx.variant.updateMany({
        where: { id: variant.id, stock: { gte: quantity } },
        data: { stock: { decrement: quantity } },
      });
      if (count === 0) {
        throw new OrderError(
          "STOCK_INSUFICIENTE",
          `Ya no hay existencias suficientes de ${variant.product.name} (talla ${variant.size}, ${variant.color}). Ajusta tu carrito.`,
        );
      }
    }

    const lines = items.map(({ quantity, variant: v }) => ({
      variantId: v.id,
      sku: v.sku,
      productName: v.product.name,
      size: v.size,
      color: v.color,
      unitPriceCents: v.product.priceCents,
      quantity,
      lineTotalCents: v.product.priceCents * quantity,
    }));

    const order = await tx.order.create({
      data: {
        publicId: randomUUID(),
        ...shipping.data,
        subtotalCents,
        couponCode: coupon?.code ?? null,
        discountCents: coupon?.discountCents ?? 0,
        totalCents: subtotalCents - (coupon?.discountCents ?? 0),
        items: { create: lines },
      },
    });
    await tx.cartItem.deleteMany({ where: { cartId } });
    return order;
  });
}

/** Pago simulado: 16 dígitos; DECLINED_CARD se rechaza. No guarda la tarjeta. */
export async function payOrder(db: OrdersDb, publicId: string, cardNumber: string) {
  const digits = String(cardNumber ?? "").replace(/[\s-]/g, "");
  const order = await db.order.findUnique({ where: { publicId }, select: { id: true, status: true } });
  if (!order) throw new OrderError("PEDIDO_INEXISTENTE", "El pedido no existe.");
  if (order.status !== "PENDIENTE") {
    throw new OrderError("TRANSICION_INVALIDA", `El pedido ya está ${STATUS_LABEL[order.status].toLowerCase()}; no se puede pagar.`);
  }
  if (!/^\d{16}$/.test(digits)) {
    throw new OrderError("DATOS_INVALIDOS", "El número de tarjeta debe tener 16 dígitos.", { card: "Debe tener 16 dígitos." });
  }
  if (digits === DECLINED_CARD) throw new OrderError("PAGO_RECHAZADO", "El banco rechazó el pago. Prueba con otra tarjeta.");

  const { count } = await db.order.updateMany({
    where: { id: order.id, status: "PENDIENTE" },
    data: { status: "PAGADO", paidAt: new Date() },
  });
  if (count === 0) throw new OrderError("TRANSICION_INVALIDA", "El pedido ya no está pendiente.");
  return db.order.findUniqueOrThrow({ where: { id: order.id } });
}

/** Cambia el estado según TRANSITIONS; al cancelar devuelve las existencias. */
export async function changeOrderStatus(db: OrdersDb, orderId: number, to: OrderStatus) {
  return db.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      select: { status: true, items: { select: { variantId: true, quantity: true } } },
    });
    if (!order) throw new OrderError("PEDIDO_INEXISTENTE", "El pedido no existe.");
    if (!canTransition(order.status, to)) {
      throw new OrderError(
        "TRANSICION_INVALIDA",
        `No se puede pasar un pedido de "${STATUS_LABEL[order.status]}" a "${STATUS_LABEL[to]}".`,
      );
    }
    const { count } = await tx.order.updateMany({ where: { id: orderId, status: order.status }, data: { status: to } });
    if (count === 0) throw new OrderError("TRANSICION_INVALIDA", "El pedido cambió mientras tanto; vuelve a intentarlo.");
    if (to === "CANCELADO") {
      for (const item of order.items) {
        if (item.variantId === null) continue;
        await tx.variant.update({ where: { id: item.variantId }, data: { stock: { increment: item.quantity } } });
      }
    }
    return tx.order.findUniqueOrThrow({ where: { id: orderId } });
  });
}

/** Pedido con líneas por su identificador público; null si no existe. */
export async function getOrderByPublicId(db: OrdersDb, publicId: string) {
  return db.order.findUnique({
    where: { publicId },
    include: { items: { orderBy: { id: "asc" } } },
  });
}
