"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { refresh, updateTag } from "next/cache";
import { db } from "@/lib/db";
import { CATALOG_CACHE_TAG } from "@/lib/catalogo/cache";
import { CatalogError, createProduct, createVariant } from "@/lib/catalogo";
import { InventoryError, setVariantStock } from "@/lib/inventario";
import { OrderError, changeOrderStatus, isOrderStatus } from "@/lib/pedidos";
import {
  ADMIN_COOKIE,
  configuredAdminPassword,
  deleteProduct,
  deleteVariant,
  isValidAdminSession,
  loginAdmin,
  parsePesosToCents,
  updateProduct,
} from "@/lib/admin";

export type AdminState = { error?: string; ok?: string };

/** Las acciones se pueden invocar directamente: se vuelve a verificar la sesión. */
async function requireAdmin() {
  if (!isValidAdminSession((await cookies()).get(ADMIN_COOKIE)?.value)) redirect("/admin/login");
}

const text = (f: FormData, k: string) => String(f.get(k) ?? "");
const int = (f: FormData, k: string) => {
  const v = text(f, k).trim();
  return v === "" ? Number.NaN : Number(v);
};
const images = (f: FormData) =>
  text(f, "imagenes")
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);

function known(e: unknown): string | null {
  if (e instanceof CatalogError || e instanceof InventoryError || e instanceof OrderError) return e.message;
  return null;
}

export async function loginAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  if (!configuredAdminPassword()) {
    return { error: "El panel está deshabilitado: define ADMIN_PASSWORD en el archivo .env." };
  }
  const token = loginAdmin(text(formData, "password"));
  if (!token) return { error: "Contraseña incorrecta." };
  (await cookies()).set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  redirect("/admin");
}

export async function logoutAction() {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/admin/login");
}

export async function createProductAction(_prev: AdminState, f: FormData): Promise<AdminState> {
  await requireAdmin();
  let id: number;
  try {
    const p = await createProduct(db, {
      name: text(f, "nombre"),
      slug: text(f, "slug"),
      description: text(f, "descripcion"),
      priceCents: parsePesosToCents(text(f, "precio")),
      categoryId: int(f, "categoria"),
      images: images(f),
    });
    id = p.id;
  } catch (e) {
    const msg = known(e);
    if (msg) return { error: msg };
    throw e;
  }
  updateTag(CATALOG_CACHE_TAG);
  redirect(`/admin/productos/${id}`);
}

export async function updateProductAction(_prev: AdminState, f: FormData): Promise<AdminState> {
  await requireAdmin();
  try {
    await updateProduct(db, int(f, "id"), {
      name: text(f, "nombre"),
      slug: text(f, "slug"),
      description: text(f, "descripcion"),
      priceCents: parsePesosToCents(text(f, "precio")),
      categoryId: int(f, "categoria"),
      images: images(f),
    });
  } catch (e) {
    const msg = known(e);
    if (msg) return { error: msg };
    throw e;
  }
  updateTag(CATALOG_CACHE_TAG);
  return { ok: "Producto guardado." };
}

export async function deleteProductAction(f: FormData) {
  await requireAdmin();
  await deleteProduct(db, int(f, "id"));
  updateTag(CATALOG_CACHE_TAG);
  redirect("/admin/productos");
}

export async function createVariantAction(_prev: AdminState, f: FormData): Promise<AdminState> {
  await requireAdmin();
  try {
    await createVariant(db, {
      productId: int(f, "productId"),
      size: text(f, "talla"),
      color: text(f, "color"),
      sku: text(f, "sku"),
      stock: int(f, "stock"),
    });
  } catch (e) {
    const msg = known(e);
    if (msg) return { error: msg };
    throw e;
  }
  updateTag(CATALOG_CACHE_TAG);
  return { ok: "Variante agregada." };
}

export async function setStockAction(_prev: AdminState, f: FormData): Promise<AdminState> {
  await requireAdmin();
  try {
    await setVariantStock(db, int(f, "variantId"), int(f, "stock"));
  } catch (e) {
    const msg = known(e);
    if (msg) return { error: msg };
    throw e;
  }
  updateTag(CATALOG_CACHE_TAG);
  return { ok: "Guardado." };
}

export async function deleteVariantAction(f: FormData) {
  await requireAdmin();
  await deleteVariant(db, int(f, "variantId"));
  updateTag(CATALOG_CACHE_TAG);
}

export async function changeOrderStatusAction(_prev: AdminState, f: FormData): Promise<AdminState> {
  await requireAdmin();
  const to = text(f, "estado");
  if (!isOrderStatus(to)) return { error: "Estado desconocido." };
  try {
    await changeOrderStatus(db, int(f, "orderId"), to);
  } catch (e) {
    const msg = known(e);
    if (msg) return { error: msg };
    throw e;
  }
  // Cancelar devuelve existencias al catálogo.
  if (to === "CANCELADO") updateTag(CATALOG_CACHE_TAG);
  refresh();
  return { ok: "Estado actualizado." };
}
