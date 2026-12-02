import Link from "next/link";
import { Suspense } from "react";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/catalogo";
import { STATUS_LABEL, getOrderByPublicId } from "@/lib/pedidos";
import { PagoSimulado } from "@/components/pago-simulado";

export const metadata = { title: "Tu pedido · Boutique" };

export default function PedidoPage({ params }: PageProps<"/pedidos/[id]">) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 p-6 sm:p-8">
      <Suspense fallback={<p className="text-neutral-500">Cargando pedido…</p>}>
        <Pedido params={params} />
      </Suspense>
    </main>
  );
}

async function Pedido({ params }: { params: PageProps<"/pedidos/[id]">["params"] }) {
  const { id } = await params;
  const order = await getOrderByPublicId(db, id);

  if (!order) {
    return (
      <div className="space-y-3 text-center">
        <h1 className="text-2xl font-semibold">Pedido no encontrado</h1>
        <p className="text-neutral-600">Revisa el enlace de tu pedido.</p>
        <Link href="/catalogo" className="text-sm underline">
          Ir al catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-neutral-500">Pedido #{order.id}</p>
        <h1 className="text-3xl font-semibold tracking-tight">
          {order.status === "PENDIENTE" ? "¡Pedido registrado!" : `Pedido ${STATUS_LABEL[order.status].toLowerCase()}`}
        </h1>
        <p className="mt-1">
          Estado: <strong>{STATUS_LABEL[order.status]}</strong>
        </p>
        <p className="mt-1 text-sm text-neutral-600">Guarda esta página: su dirección es la forma de consultar tu pedido.</p>
      </div>

      {order.status === "PENDIENTE" && <PagoSimulado publicId={order.publicId} />}

      <section className="rounded-lg border border-neutral-200 p-4">
        <h2 className="mb-3 font-medium">Artículos</h2>
        <ul className="space-y-2 text-sm">
          {order.items.map((i) => (
            <li key={i.id} className="flex justify-between gap-2">
              <span>
                {i.quantity} × {i.productName} ({i.size}, {i.color}) · {formatPrice(i.unitPriceCents)} c/u
              </span>
              <span>{formatPrice(i.lineTotalCents)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 space-y-1 border-t border-neutral-200 pt-3 text-sm">
          {order.totalCents !== order.subtotalCents && (
            <p className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatPrice(order.subtotalCents)}</span>
            </p>
          )}
          {order.discountCents > 0 && (
            <p className="flex justify-between text-green-800">
              <span>Descuento ({order.couponCode})</span>
              <span>−{formatPrice(order.discountCents)}</span>
            </p>
          )}
          <p className="flex justify-between text-base font-medium">
            <span>Total</span>
            <span>{formatPrice(order.totalCents)}</span>
          </p>
        </div>
      </section>

      <section className="rounded-lg border border-neutral-200 p-4 text-sm">
        <h2 className="mb-2 font-medium">Envío</h2>
        <p>{order.customerName}</p>
        <p>
          {order.street}, {order.city}, {order.state}, C.P. {order.postalCode}
        </p>
        <p>
          {order.email} · {order.phone}
        </p>
      </section>
    </div>
  );
}
