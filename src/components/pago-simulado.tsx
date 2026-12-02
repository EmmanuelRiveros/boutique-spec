"use client";

import { useActionState } from "react";
import { payOrderAction, type PaymentState } from "@/app/checkout/actions";

export function PagoSimulado({ publicId }: { publicId: string }) {
  const [state, action, pending] = useActionState<PaymentState, FormData>(payOrderAction, {});
  return (
    <form action={action} className="space-y-3 rounded-lg border border-neutral-200 p-4">
      <h2 className="font-medium">Pago simulado</h2>
      <p className="text-sm text-neutral-600">
        Es una tienda de demostración: no se cobra nada ni se guarda la tarjeta. Usa{" "}
        <code>4242 4242 4242 4242</code> para aprobar o <code>4000 0000 0000 0002</code> para ver un rechazo.
      </p>
      <input type="hidden" name="publicId" value={publicId} />
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Número de tarjeta</span>
        <input
          name="tarjeta"
          inputMode="numeric"
          autoComplete="off"
          placeholder="4242 4242 4242 4242"
          className="w-full rounded border border-neutral-300 bg-white px-2 py-1.5 text-sm text-neutral-900"
        />
      </label>
      {state.error && (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="rounded bg-neutral-900 px-5 py-2 text-sm text-white hover:bg-neutral-700 disabled:opacity-60"
      >
        {pending ? "Procesando…" : "Pagar"}
      </button>
    </form>
  );
}
