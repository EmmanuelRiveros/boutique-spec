import { beforeEach, describe, expect, it } from "vitest";
import { db, resetDb } from "../helpers/db";
import {
  DiscountError,
  EXAMPLE_COUPONS,
  computeDiscount,
  createCoupon,
  seedCoupons,
  validateCoupon,
} from "@/lib/descuentos";

// Spec: descuentos

beforeEach(resetDb);

async function esperaError(p: Promise<unknown>, code: DiscountError["code"]): Promise<DiscountError> {
  const e = await p.then(
    () => null,
    (err: unknown) => err,
  );
  expect(e).toBeInstanceOf(DiscountError);
  expect((e as DiscountError).code).toBe(code);
  return e as DiscountError;
}

describe("Requirement: Cupones de descuento", () => {
  it("Scenario: Registrar cupón válido", async () => {
    const c = await createCoupon(db, { code: "bienvenida10", type: "PORCENTAJE", value: 10 });
    expect(c).toMatchObject({ code: "BIENVENIDA10", type: "PORCENTAJE", value: 10, active: true, minSubtotalCents: 0 });
  });

  it("Scenario: Valor de cupón inválido", async () => {
    await esperaError(createCoupon(db, { code: "CERO", type: "PORCENTAJE", value: 0 }), "CUPON_INVALIDO");
    await esperaError(createCoupon(db, { code: "MUCHO", type: "PORCENTAJE", value: 150 }), "CUPON_INVALIDO");
    await esperaError(createCoupon(db, { code: "NEGATIVO", type: "MONTO_FIJO", value: -500 }), "CUPON_INVALIDO");
    expect(await db.coupon.count()).toBe(0);
  });

  it("Scenario: Código repetido", async () => {
    await createCoupon(db, { code: "BIENVENIDA10", type: "PORCENTAJE", value: 10 });
    await esperaError(createCoupon(db, { code: "Bienvenida10", type: "MONTO_FIJO", value: 500 }), "CUPON_DUPLICADO");
    expect(await db.coupon.count()).toBe(1);
  });
});

describe("Requirement: Calcular el descuento", () => {
  it("Scenario: Descuento por porcentaje", () => {
    expect(computeDiscount({ type: "PORCENTAJE", value: 10 }, 159900)).toBe(15990);
  });

  it("Scenario: Redondeo del porcentaje", () => {
    expect(computeDiscount({ type: "PORCENTAJE", value: 15 }, 999)).toBe(149);
  });

  it("Scenario: Monto fijo mayor que el subtotal", () => {
    expect(computeDiscount({ type: "MONTO_FIJO", value: 10000 }, 8000)).toBe(8000);
  });

  it("Scenario: Código en minúsculas y con espacios", async () => {
    await createCoupon(db, { code: "BIENVENIDA10", type: "PORCENTAJE", value: 10 });
    const r = await validateCoupon(db, " bienvenida10 ", 100000);
    expect(r).toEqual({ code: "BIENVENIDA10", discountCents: 10000, label: "10 %" });
  });
});

describe("Requirement: Rechazar cupones no aplicables", () => {
  it("Scenario: Cupón inexistente", async () => {
    const e = await esperaError(validateCoupon(db, "NOEXISTE", 100000), "CUPON_INEXISTENTE");
    expect(e.message).toContain("no existe");
  });

  it("Scenario: Cupón inactivo", async () => {
    await createCoupon(db, { code: "PAUSADO15", type: "PORCENTAJE", value: 15, active: false });
    const e = await esperaError(validateCoupon(db, "PAUSADO15", 100000), "CUPON_INACTIVO");
    expect(e.message).toContain("no está disponible");
  });

  it("Scenario: Cupón vencido", async () => {
    await createCoupon(db, { code: "VERANO", type: "PORCENTAJE", value: 20, expiresAt: new Date("2026-09-01T00:00:00Z") });
    const e = await esperaError(validateCoupon(db, "VERANO", 100000, new Date("2026-09-02T00:00:00Z")), "CUPON_VENCIDO");
    expect(e.message).toContain("venció");
    // Antes del vencimiento sí aplica.
    expect((await validateCoupon(db, "VERANO", 100000, new Date("2026-08-31T00:00:00Z"))).discountCents).toBe(20000);
  });

  it("Scenario: Subtotal menor al mínimo", async () => {
    await createCoupon(db, { code: "DESCUENTO100", type: "MONTO_FIJO", value: 10000, minSubtotalCents: 50000 });
    const e = await esperaError(validateCoupon(db, "DESCUENTO100", 45000), "SUBTOTAL_MINIMO");
    expect(e.message).toContain("$500.00 MXN");
    expect((await validateCoupon(db, "DESCUENTO100", 50000)).discountCents).toBe(10000);
  });
});

describe("Requirement: Cupones de ejemplo", () => {
  it("Scenario: Carga repetida de cupones", async () => {
    await seedCoupons(db);
    const primera = await db.coupon.findMany({ orderBy: { code: "asc" }, select: { code: true, type: true, value: true, active: true } });
    await seedCoupons(db);
    const segunda = await db.coupon.findMany({ orderBy: { code: "asc" }, select: { code: true, type: true, value: true, active: true } });
    expect(primera).toHaveLength(EXAMPLE_COUPONS.length);
    expect(segunda).toEqual(primera);
    const tipos = new Set(primera.map((c) => c.type));
    expect(tipos).toEqual(new Set(["PORCENTAJE", "MONTO_FIJO"]));
    expect(primera.some((c) => !c.active)).toBe(true);
    expect(await db.coupon.count({ where: { expiresAt: { lt: new Date() } } })).toBeGreaterThan(0);
  });
});
