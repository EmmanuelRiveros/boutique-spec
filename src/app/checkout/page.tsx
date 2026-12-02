import Link from "next/link";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/catalogo";
import { CART_COOKIE, findCartByToken, getCartSummary } from "@/lib/carrito";
import { SHIPPING_FIELDS } from "@/lib/pedidos";
import { FormularioCheckout } from "@/components/formulario-checkout";

export const metadata = { title: "Checkout · Boutique" };

export default function CheckoutPage() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 p-6 sm:p-8">
      <h1 className="mb-6 text-3xl font-semibold tracking-tight">Finalizar compra</h1>
      <Suspense fallback={<p className="text-neutral-500">Cargando…</p>}>
        <Checkout />
      </Suspense>
    </main>
  );
}

async function Checkout() {
  const cart = await findCartByToken(db, (await cookies()).get(CART_COOKIE)?.value);
  const summary = cart ? await getCartSummary(db, cart.id) : null;

  if (!summary || summary.lines.length === 0) {
    return (
      <div className="rounded border border-dashed border-neutral-300 p-8 text-center">
        <p className="mb-3 text-neutral-700">Tu carrito está vacío.</p>
        <Link href="/catalogo" className="text-sm underline">
          Ir al catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-10 md:grid-cols-[1fr_20rem]">
      <FormularioCheckout fields={SHIPPING_FIELDS} />
      <aside className="h-fit space-y-3 rounded-lg border border-neutral-200 p-4">
        <h2 className="font-medium">Resumen</h2>
        <ul className="space-y-2 text-sm">
          {summary.lines.map((l) => (
            <li key={l.variantId} className="flex justify-between gap-2">
              <span>
                {l.quantity} × {l.productName} ({l.size}, {l.color})
              </span>
              <span>{formatPrice(l.lineTotalCents)}</span>
            </li>
          ))}
        </ul>
        <p className="flex justify-between border-t border-neutral-200 pt-3 font-medium">
          <span>Subtotal</span>
          <span>{formatPrice(summary.subtotalCents)}</span>
        </p>
        <p className="text-xs text-neutral-500">Si tienes un cupón, el descuento se aplica al confirmar.</p>
        <Link href="/carrito" className="text-sm underline">
          Editar carrito
        </Link>
      </aside>
    </div>
  );
}
