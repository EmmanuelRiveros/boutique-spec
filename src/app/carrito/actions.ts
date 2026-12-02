"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import {
  CART_COOKIE,
  CartError,
  addToCart,
  clearCart,
  findCartByToken,
  getOrCreateCart,
  removeFromCart,
  setCartItemQuantity,
} from "@/lib/carrito";

export type CartActionState = { error?: string };

const toInt = (v: FormDataEntryValue | null) => (v === null || v === "" ? Number.NaN : Number(v));

/** Carrito del visitante; lo crea y fija la cookie si no existe. */
async function currentCart() {
  const jar = await cookies();
  const cart = await getOrCreateCart(db, jar.get(CART_COOKIE)?.value);
  if (cart.created) {
    jar.set(CART_COOKIE, cart.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  return cart;
}

async function existingCart() {
  return findCartByToken(db, (await cookies()).get(CART_COOKIE)?.value);
}

export async function addToCartAction(_prev: CartActionState, formData: FormData): Promise<CartActionState> {
  const variantId = toInt(formData.get("variantId"));
  if (!Number.isSafeInteger(variantId)) return { error: "Elige una talla y un color." };
  try {
    const cart = await currentCart();
    await addToCart(db, cart.id, variantId, toInt(formData.get("cantidad")));
  } catch (e) {
    if (e instanceof CartError) return { error: e.message };
    throw e;
  }
  redirect("/carrito");
}

export async function updateQuantityAction(_prev: CartActionState, formData: FormData): Promise<CartActionState> {
  const cart = await existingCart();
  if (!cart) return {};
  try {
    await setCartItemQuantity(db, cart.id, toInt(formData.get("variantId")), toInt(formData.get("cantidad")));
  } catch (e) {
    if (e instanceof CartError) return { error: e.message };
    throw e;
  }
  return {};
}

export async function removeItemAction(formData: FormData) {
  const cart = await existingCart();
  if (cart) await removeFromCart(db, cart.id, toInt(formData.get("variantId")));
}

export async function clearCartAction() {
  const cart = await existingCart();
  if (cart) await clearCart(db, cart.id);
}
