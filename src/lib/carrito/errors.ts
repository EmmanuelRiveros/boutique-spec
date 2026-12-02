export type CartErrorCode = "CANTIDAD_INVALIDA" | "VARIANTE_INEXISTENTE" | "STOCK_INSUFICIENTE";

/** Error de reglas del carrito, con mensaje en español y un código distinguible. */
export class CartError extends Error {
  readonly code: CartErrorCode;
  constructor(code: CartErrorCode, message: string) {
    super(message);
    this.name = "CartError";
    this.code = code;
  }
}
