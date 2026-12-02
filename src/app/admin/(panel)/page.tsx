import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { STATUS_LABEL, ORDER_STATUSES } from "@/lib/pedidos";

export const metadata = { title: "Administración · Boutique" };

export default function AdminHome() {
  return (
    <main>
      <h1 className="mb-6 text-3xl font-semibold tracking-tight">Resumen</h1>
      <Suspense fallback={<p className="text-neutral-500">Cargando…</p>}>
        <Resumen />
      </Suspense>
    </main>
  );
}

async function Resumen() {
  await connection();
  const [productos, agotadas, porEstado] = await Promise.all([
    db.product.count(),
    db.variant.count({ where: { stock: 0 } }),
    db.order.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const count = new Map(porEstado.map((r) => [r.status, r._count._all]));
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Link href="/admin/productos" className="rounded-lg border border-neutral-200 p-4 hover:bg-neutral-50 dark:hover:bg-neutral-900">
        <p className="text-sm text-neutral-500">Productos</p>
        <p className="text-3xl font-semibold">{productos}</p>
        <p className="text-sm text-neutral-600">{agotadas} variantes agotadas</p>
      </Link>
      {ORDER_STATUSES.filter((s) => s !== "ENTREGADO" && s !== "CANCELADO").map((s) => (
        <Link
          key={s}
          href={`/admin/pedidos?estado=${s}`}
          className="rounded-lg border border-neutral-200 p-4 hover:bg-neutral-50 dark:hover:bg-neutral-900"
        >
          <p className="text-sm text-neutral-500">Pedidos: {STATUS_LABEL[s].toLowerCase()}</p>
          <p className="text-3xl font-semibold">{count.get(s) ?? 0}</p>
        </Link>
      ))}
    </div>
  );
}
