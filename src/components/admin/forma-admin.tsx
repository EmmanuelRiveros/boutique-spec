"use client";

import { useActionState } from "react";
import type { AdminState } from "@/app/admin/actions";

type Action = (prev: AdminState, formData: FormData) => Promise<AdminState>;

/** Formulario del panel con mensajes de error/éxito de la acción. */
export function FormaAdmin({
  action,
  children,
  submit,
  className = "space-y-3",
  inline = false,
}: {
  action: Action;
  children: React.ReactNode;
  submit: string;
  className?: string;
  inline?: boolean;
}) {
  const [state, formAction, pending] = useActionState<AdminState, FormData>(action, {});
  return (
    <form action={formAction} className={inline ? "flex flex-wrap items-center gap-2" : className}>
      {children}
      <button
        type="submit"
        disabled={pending}
        className="rounded bg-neutral-900 px-3 py-1.5 text-sm text-white hover:bg-neutral-700 disabled:opacity-60"
      >
        {pending ? "…" : submit}
      </button>
      {state.error && (
        <p role="alert" className="w-full text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state.ok && !state.error && (
        <p role="status" className="w-full text-sm text-green-700">
          {state.ok}
        </p>
      )}
    </form>
  );
}

export const inputAdmin = "w-full rounded border border-neutral-300 bg-white px-2 py-1.5 text-sm text-neutral-900";
