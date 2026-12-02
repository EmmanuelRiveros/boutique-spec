"use client";

import { useActionState } from "react";
import { updateQuantityAction, type CartActionState } from "@/app/carrito/actions";

/** Cambia la cantidad de una línea del carrito (0 la quita). */
export function CantidadCarrito({ variantId, quantity, max }: { variantId: number; quantity: number; max: number }) {
  const [state, action, pending] = useActionState<CartActionState, FormData>(updateQuantityAction, {});
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="variantId" value={variantId} />
      <label className="sr-only" htmlFor={`cantidad-${variantId}`}>
        Cantidad
      </label>
      <input
        id={`cantidad-${variantId}`}
        name="cantidad"
        type="number"
        min={0}
        max={Math.max(max, quantity)}
        step={1}
        defaultValue={quantity}
        key={quantity}
        className="w-16 rounded border border-neutral-300 bg-white px-2 py-1 text-sm text-neutral-900"
      />
      <button type="submit" disabled={pending} className="text-sm underline disabled:opacity-60">
        Actualizar
      </button>
      {state.error && (
        <p role="alert" className="w-full text-sm text-red-700">
          {state.error}
        </p>
      )}
    </form>
  );
}
