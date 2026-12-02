import Link from "next/link";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/catalogo";
import { CART_COOKIE, findCartByToken, getCartSummary } from "@/lib/carrito";
import { CantidadCarrito } from "@/components/cantidad-carrito";
import { clearCartAction, removeItemAction } from "./actions";

export const metadata = { title: "Carrito · Boutique" };

export default function CarritoPage() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 p-6 sm:p-8">
      <h1 className="mb-6 text-3xl font-semibold tracking-tight">Tu carrito</h1>
      <Suspense fallback={<p className="text-neutral-500">Cargando carrito…</p>}>
        <Carrito />
      </Suspense>
    </main>
  );
}

async function Carrito() {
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

  const faltaStock = summary.lines.some((l) => !l.stockSuficiente);

  return (
    <div className="space-y-6">
      <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200">
        {summary.lines.map((l) => (
          <li key={l.variantId} className="flex gap-4 p-4">
            {l.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={l.imageUrl} alt="" className="h-24 w-18 rounded bg-neutral-100 object-cover" />
            ) : (
              <div className="h-24 w-18 rounded bg-neutral-100" />
            )}
            <div className="flex flex-1 flex-col gap-1">
              <Link href={`/productos/${l.productSlug}`} className="font-medium hover:underline">
                {l.productName}
              </Link>
              <p className="text-sm text-neutral-600">
                Talla {l.size} · {l.color} · {formatPrice(l.unitPriceCents)} c/u
              </p>
              {!l.stockSuficiente && (
                <p role="alert" className="text-sm text-amber-800">
                  {l.stock === 0 ? "Se agotó esta variante." : `Solo quedan ${l.stock} disponibles; ajusta la cantidad.`}
                </p>
              )}
              <div className="mt-1 flex flex-wrap items-center gap-4">
                <CantidadCarrito variantId={l.variantId} quantity={l.quantity} max={l.stock} />
                <form action={removeItemAction}>
                  <input type="hidden" name="variantId" value={l.variantId} />
                  <button type="submit" className="text-sm text-red-700 underline">
                    Quitar
                  </button>
                </form>
              </div>
            </div>
            <p className="font-medium">{formatPrice(l.lineTotalCents)}</p>
          </li>
        ))}
      </ul>

      <div className="flex flex-col items-end gap-3">
        <p className="text-lg">
          {summary.itemCount} {summary.itemCount === 1 ? "pieza" : "piezas"} · Subtotal{" "}
          <strong>{formatPrice(summary.subtotalCents)}</strong>
        </p>
        <div className="flex items-center gap-4">
          <form action={clearCartAction}>
            <button type="submit" className="text-sm underline">
              Vaciar carrito
            </button>
          </form>
          <Link href="/catalogo" className="text-sm underline">
            Seguir comprando
          </Link>
          {faltaStock ? (
            <span className="rounded bg-neutral-300 px-5 py-2.5 text-sm text-neutral-600">Ajusta las cantidades para continuar</span>
          ) : (
            <Link href="/checkout" className="rounded bg-neutral-900 px-5 py-2.5 text-sm text-white hover:bg-neutral-700">
              Continuar al pago
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
