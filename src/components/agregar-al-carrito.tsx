"use client";

import { useActionState } from "react";
import { addToCartAction, type CartActionState } from "@/app/carrito/actions";

type Variant = { id: number; size: string; color: string; stock: number };

export function AgregarAlCarrito({ variants }: { variants: Variant[] }) {
  const [state, action, pending] = useActionState<CartActionState, FormData>(addToCartAction, {});
  const firstAvailable = variants.find((v) => v.stock > 0);

  if (!firstAvailable) {
    return <p className="rounded bg-neutral-100 p-3 text-sm text-neutral-700">Producto agotado por ahora.</p>;
  }

  return (
    <form action={action} className="space-y-3 rounded-lg border border-neutral-200 p-4">
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Talla y color</span>
        <select
          name="variantId"
          defaultValue={firstAvailable.id}
          className="w-full rounded border border-neutral-300 bg-white px-2 py-1.5 text-sm text-neutral-900"
        >
          {variants.map((v) => (
            <option key={v.id} value={v.id} disabled={v.stock === 0}>
              {v.size} · {v.color} — {v.stock === 0 ? "agotado" : `${v.stock} disponibles`}
            </option>
          ))}
        </select>
      </label>
      <div className="flex items-end gap-3">
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Cantidad</span>
          <input
            name="cantidad"
            type="number"
            min={1}
            step={1}
            defaultValue={1}
            className="w-20 rounded border border-neutral-300 bg-white px-2 py-1.5 text-sm text-neutral-900"
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          className="rounded bg-neutral-900 px-5 py-2 text-sm text-white hover:bg-neutral-700 disabled:opacity-60"
        >
          {pending ? "Agregando…" : "Agregar al carrito"}
        </button>
      </div>
      {state.error && (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      )}
    </form>
  );
}
