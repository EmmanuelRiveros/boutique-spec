"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { db } from "@/lib/db";
import { CATALOG_CACHE_TAG } from "@/lib/catalogo/cache";
import { CART_COOKIE, findCartByToken } from "@/lib/carrito";
import { OrderError, SHIPPING_FIELDS, payOrder, placeOrder } from "@/lib/pedidos";

export type CheckoutState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
};

export async function placeOrderAction(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const values: Record<string, string> = {};
  for (const { name } of SHIPPING_FIELDS) values[name] = String(formData.get(name) ?? "");
  values.coupon = String(formData.get("coupon") ?? "").trim();

  const cart = await findCartByToken(db, (await cookies()).get(CART_COOKIE)?.value);
  if (!cart) return { error: "Tu carrito está vacío.", values };

  let publicId: string;
  try {
    const order = await placeOrder(db, cart.id, values, values.coupon);
    publicId = order.publicId;
  } catch (e) {
    if (e instanceof OrderError) return { error: e.message, fieldErrors: e.fieldErrors, values };
    throw e;
  }
  // Cambiaron existencias: el detalle de producto (cacheado) debe mostrarlas al día.
  updateTag(CATALOG_CACHE_TAG);
  redirect(`/pedidos/${publicId}`);
}

export type PaymentState = { error?: string };

export async function payOrderAction(_prev: PaymentState, formData: FormData): Promise<PaymentState> {
  const publicId = String(formData.get("publicId") ?? "");
  try {
    await payOrder(db, publicId, String(formData.get("tarjeta") ?? ""));
  } catch (e) {
    if (e instanceof OrderError) return { error: e.message };
    throw e;
  }
  redirect(`/pedidos/${publicId}`);
}
