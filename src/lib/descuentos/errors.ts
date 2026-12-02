export type DiscountErrorCode =
  | "CUPON_INVALIDO"
  | "CUPON_DUPLICADO"
  | "CUPON_INEXISTENTE"
  | "CUPON_INACTIVO"
  | "CUPON_VENCIDO"
  | "SUBTOTAL_MINIMO";

/** Error de reglas de cupones, con mensaje en español y un código distinguible. */
export class DiscountError extends Error {
  readonly code: DiscountErrorCode;
  constructor(code: DiscountErrorCode, message: string) {
    super(message);
    this.name = "DiscountError";
    this.code = code;
  }
}
