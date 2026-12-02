export type OrderErrorCode =
  | "DATOS_INVALIDOS"
  | "CARRITO_VACIO"
  | "STOCK_INSUFICIENTE"
  | "PAGO_RECHAZADO"
  | "TRANSICION_INVALIDA"
  | "PEDIDO_INEXISTENTE"
  | "CUPON_INVALIDO";

/** Error de checkout/pedidos con mensaje en español; `fieldErrors` trae los errores por campo. */
export class OrderError extends Error {
  readonly code: OrderErrorCode;
  readonly fieldErrors: Record<string, string>;
  constructor(code: OrderErrorCode, message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = "OrderError";
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}
