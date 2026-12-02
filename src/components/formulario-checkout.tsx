"use client";

import { useActionState } from "react";
import { placeOrderAction, type CheckoutState } from "@/app/checkout/actions";

type Field = { name: string; label: string };

const input = "w-full rounded border border-neutral-300 bg-white px-2 py-1.5 text-sm text-neutral-900";

const AUTOCOMPLETE: Record<string, string> = {
  customerName: "name",
  email: "email",
  phone: "tel",
  street: "street-address",
  city: "address-level2",
  state: "address-level1",
  postalCode: "postal-code",
};

export function FormularioCheckout({ fields, children }: { fields: Field[]; children?: React.ReactNode }) {
  const [state, action, pending] = useActionState<CheckoutState, FormData>(placeOrderAction, {});
  return (
    <form action={action} className="space-y-4" noValidate>
      <fieldset className="grid gap-3 sm:grid-cols-2">
        <legend className="mb-2 text-lg font-medium">Datos de envío</legend>
        {fields.map((f) => {
          const error = state.fieldErrors?.[f.name];
          return (
            <label key={f.name} className={`block text-sm ${f.name === "street" || f.name === "customerName" ? "sm:col-span-2" : ""}`}>
              <span className="mb-1 block font-medium">{f.label}</span>
              <input
                name={f.name}
                type={f.name === "email" ? "email" : f.name === "phone" ? "tel" : "text"}
                autoComplete={AUTOCOMPLETE[f.name]}
                defaultValue={state.values?.[f.name]}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${f.name}-error` : undefined}
                className={input}
              />
              {error && (
                <span id={`${f.name}-error`} className="mt-1 block text-red-700">
                  {error}
                </span>
              )}
            </label>
          );
        })}
      </fieldset>
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Cupón (opcional)</span>
        <input
          name="coupon"
          type="text"
          autoComplete="off"
          placeholder="BIENVENIDA10"
          defaultValue={state.values?.coupon}
          aria-invalid={state.fieldErrors?.coupon ? true : undefined}
          aria-describedby={state.fieldErrors?.coupon ? "coupon-error" : undefined}
          className={`${input} uppercase sm:max-w-xs`}
        />
        {state.fieldErrors?.coupon && (
          <span id="coupon-error" className="mt-1 block text-red-700">
            {state.fieldErrors.coupon}
          </span>
        )}
      </label>
      {children}
      {state.error && (
        <p role="alert" className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded bg-neutral-900 px-5 py-2.5 text-white hover:bg-neutral-700 disabled:opacity-60"
      >
        {pending ? "Confirmando…" : "Confirmar pedido"}
      </button>
    </form>
  );
}
