import type { Coupon, CouponType, Prisma, PrismaClient } from "@/generated/prisma/client";
import { formatPrice } from "@/lib/catalogo/price";
import { DiscountError } from "./errors";

/** Sirve el cliente normal o el de una transacción. */
export type CouponDb = PrismaClient | Prisma.TransactionClient;

export type CouponInput = {
  code: string;
  type: CouponType;
  value: number;
  active?: boolean;
  expiresAt?: Date | null;
  minSubtotalCents?: number;
};

export type AppliedCoupon = { code: string; discountCents: number; label: string };

/** " bienvenida10 " -> "BIENVENIDA10". */
export function normalizeCouponCode(code: unknown): string {
  return String(code ?? "").trim().toUpperCase();
}

/** "10 %" o "$100.00 MXN". */
export function couponLabel(coupon: Pick<Coupon, "type" | "value">): string {
  return coupon.type === "PORCENTAJE" ? `${coupon.value} %` : formatPrice(coupon.value);
}

function assertValidCoupon(input: CouponInput, code: string) {
  if (!/^[A-Z0-9_-]{3,30}$/.test(code)) {
    throw new DiscountError("CUPON_INVALIDO", "El código debe tener de 3 a 30 letras, números, guiones o guiones bajos.");
  }
  if (!Number.isInteger(input.value)) throw new DiscountError("CUPON_INVALIDO", "El valor del cupón debe ser un número entero.");
  if (input.type === "PORCENTAJE" && (input.value < 1 || input.value > 100)) {
    throw new DiscountError("CUPON_INVALIDO", "Un cupón de porcentaje debe valer entre 1 y 100.");
  }
  if (input.type === "MONTO_FIJO" && input.value <= 0) {
    throw new DiscountError("CUPON_INVALIDO", "Un cupón de monto fijo debe valer más de cero.");
  }
  const min = input.minSubtotalCents ?? 0;
  if (!Number.isInteger(min) || min < 0) {
    throw new DiscountError("CUPON_INVALIDO", "El subtotal mínimo debe ser un número entero de centavos no negativo.");
  }
}

/** Registra un cupón; el código se guarda en mayúsculas. */
export async function createCoupon(db: CouponDb, input: CouponInput) {
  const code = normalizeCouponCode(input.code);
  assertValidCoupon(input, code);
  if (await db.coupon.findUnique({ where: { code } })) {
    throw new DiscountError("CUPON_DUPLICADO", `Ya existe un cupón con el código ${code}.`);
  }
  return db.coupon.create({
    data: {
      code,
      type: input.type,
      value: input.value,
      active: input.active ?? true,
      expiresAt: input.expiresAt ?? null,
      minSubtotalCents: input.minSubtotalCents ?? 0,
    },
  });
}

/** Porcentaje redondeado hacia abajo; monto fijo sin exceder el subtotal. */
export function computeDiscount(coupon: Pick<Coupon, "type" | "value">, subtotalCents: number): number {
  const discount =
    coupon.type === "PORCENTAJE" ? Math.floor((subtotalCents * coupon.value) / 100) : coupon.value;
  return Math.max(0, Math.min(discount, subtotalCents));
}

/** Valida el cupón contra el subtotal y la fecha; devuelve el descuento o lanza DiscountError. */
export async function validateCoupon(
  db: CouponDb,
  rawCode: unknown,
  subtotalCents: number,
  now: Date = new Date(),
): Promise<AppliedCoupon> {
  const code = normalizeCouponCode(rawCode);
  const coupon = code ? await db.coupon.findUnique({ where: { code } }) : null;
  if (!coupon) throw new DiscountError("CUPON_INEXISTENTE", `El cupón ${code || "indicado"} no existe.`);
  if (!coupon.active) throw new DiscountError("CUPON_INACTIVO", `El cupón ${code} no está disponible.`);
  if (coupon.expiresAt && now > coupon.expiresAt) {
    throw new DiscountError("CUPON_VENCIDO", `El cupón ${code} ya venció.`);
  }
  if (subtotalCents < coupon.minSubtotalCents) {
    throw new DiscountError(
      "SUBTOTAL_MINIMO",
      `El cupón ${code} aplica en compras desde ${formatPrice(coupon.minSubtotalCents)}.`,
    );
  }
  return { code, discountCents: computeDiscount(coupon, subtotalCents), label: couponLabel(coupon) };
}

/** Cupones de demostración. */
export const EXAMPLE_COUPONS: CouponInput[] = [
  { code: "BIENVENIDA10", type: "PORCENTAJE", value: 10 },
  { code: "DESCUENTO100", type: "MONTO_FIJO", value: 10000, minSubtotalCents: 50000 },
  { code: "VERANO2025", type: "PORCENTAJE", value: 20, expiresAt: new Date("2025-09-01T00:00:00Z") },
  { code: "PAUSADO15", type: "PORCENTAJE", value: 15, active: false },
];

/** Carga los cupones de ejemplo; idempotente (upsert por código). */
export async function seedCoupons(db: CouponDb) {
  for (const input of EXAMPLE_COUPONS) {
    const code = normalizeCouponCode(input.code);
    assertValidCoupon(input, code);
    const data = {
      type: input.type,
      value: input.value,
      active: input.active ?? true,
      expiresAt: input.expiresAt ?? null,
      minSubtotalCents: input.minSubtotalCents ?? 0,
    };
    await db.coupon.upsert({ where: { code }, update: data, create: { code, ...data } });
  }
}
