import Link from "next/link";
import { Suspense } from "react";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/catalogo";
import { listOrders } from "@/lib/admin";
import { ORDER_STATUSES, STATUS_LABEL, TRANSITIONS, isOrderStatus } from "@/lib/pedidos";
import { FormaAdmin, inputAdmin } from "@/components/admin/forma-admin";
import { changeOrderStatusAction } from "../../actions";

export const metadata = { title: "Pedidos · Administración · Boutique" };

const fecha = new Intl.DateTimeFormat("es-MX", { dateStyle: "medium", timeStyle: "short" });

export default function PedidosAdmin({ searchParams }: PageProps<"/admin/pedidos">) {
  return (
    <main>
      <h1 className="mb-6 text-3xl font-semibold tracking-tight">Pedidos</h1>
      <Suspense fallback={<p className="text-neutral-500">Cargando…</p>}>
        <Pedidos searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Pedidos({ searchParams }: { searchParams: PageProps<"/admin/pedidos">["searchParams"] }) {
  const { estado } = await searchParams;
  const filtro = isOrderStatus(estado) ? estado : undefined;
  const orders = await listOrders(db, filtro);

  return (
    <div className="space-y-4">
      <nav className="flex flex-wrap gap-2 text-sm" aria-label="Filtrar por estado">
        <Link href="/admin/pedidos" className={`rounded border px-3 py-1 ${!filtro ? "border-neutral-900 font-medium" : "border-neutral-300"}`}>
          Todos
        </Link>
        {ORDER_STATUSES.map((s) => (
          <Link
            key={s}
            href={`/admin/pedidos?estado=${s}`}
            className={`rounded border px-3 py-1 ${filtro === s ? "border-neutral-900 font-medium" : "border-neutral-300"}`}
          >
            {STATUS_LABEL[s]}
          </Link>
        ))}
      </nav>

      {orders.length === 0 ? (
        <p className="text-neutral-600">No hay pedidos{filtro ? ` en estado "${STATUS_LABEL[filtro]}"` : ""}.</p>
      ) : (
        <ul className="space-y-3">
          {orders.map((o) => (
            <li key={o.id} className="rounded-lg border border-neutral-200 p-4 text-sm">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p>
                  <strong>#{o.id}</strong> · {fecha.format(o.createdAt)} · {o.customerName} ({o.email})
                </p>
                <p>
                  <span className="mr-3 rounded bg-neutral-100 px-2 py-0.5 text-neutral-800">{STATUS_LABEL[o.status]}</span>
                  {o.couponCode && <span className="mr-2 text-green-800">cupón {o.couponCode}</span>}
                  <strong>{formatPrice(o.totalCents)}</strong>
                </p>
              </div>
              <ul className="mt-2 text-neutral-700">
                {o.items.map((i) => (
                  <li key={i.id}>
                    {i.quantity} × {i.productName} ({i.size}, {i.color}) — {i.sku}
                  </li>
                ))}
              </ul>
              <p className="mt-1 text-neutral-600">
                Envío: {o.street}, {o.city}, {o.state}, C.P. {o.postalCode} · Tel. {o.phone}
              </p>
              {TRANSITIONS[o.status].length > 0 && (
                <div className="mt-3">
                  <FormaAdmin action={changeOrderStatusAction} submit="Cambiar estado" inline>
                    <input type="hidden" name="orderId" value={o.id} />
                    <select name="estado" aria-label={`Nuevo estado del pedido ${o.id}`} className={`${inputAdmin} w-auto`}>
                      {TRANSITIONS[o.status].map((s) => (
                        <option key={s} value={s}>
                          {STATUS_LABEL[s]}
                        </option>
                      ))}
                    </select>
                  </FormaAdmin>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
