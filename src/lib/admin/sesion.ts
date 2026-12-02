import { createHmac, timingSafeEqual } from "node:crypto";

/** Nombre de la cookie de sesión del administrador. */
export const ADMIN_COOKIE = "admin";
const MESSAGE = "boutique-admin-v1";

function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

/** Contraseña configurada; cadena vacía = panel deshabilitado. */
export function configuredAdminPassword(): string {
  return process.env.ADMIN_PASSWORD ?? "";
}

/** true solo si hay contraseña configurada y coincide. */
export function verifyAdminPassword(input: string, expected = configuredAdminPassword()): boolean {
  if (!expected) return false;
  return safeEqual(String(input ?? ""), expected);
}

/** Token de sesión firmado con la contraseña: cambiarla invalida las sesiones. */
export function adminSessionToken(secret = configuredAdminPassword()): string {
  if (!secret) throw new Error("ADMIN_PASSWORD no está configurada.");
  return createHmac("sha256", secret).update(MESSAGE).digest("hex");
}

export function isValidAdminSession(token: string | undefined | null, secret = configuredAdminPassword()): boolean {
  if (!secret || !token) return false;
  return safeEqual(token, adminSessionToken(secret));
}

/** Inicia sesión: devuelve el token si la contraseña es correcta, o null. */
export function loginAdmin(input: string, secret = configuredAdminPassword()): string | null {
  return verifyAdminPassword(input, secret) ? adminSessionToken(secret) : null;
}
