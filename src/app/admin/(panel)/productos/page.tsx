import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/catalogo";
import { listAdminProducts } from "@/lib/admin";

export const metadata = { title: "Productos · Administración · Boutique" };

export default function ProductosAdmin() {
  return (
    <main>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-semibold tracking-tight">Productos</h1>
        <Link href="/admin/productos/nuevo" className="rounded bg-neutral-900 px-4 py-2 text-sm text-white hover:bg-neutral-700">
          Nuevo producto
        </Link>
      </div>
      <Suspense fallback={<p className="text-neutral-500">Cargando…</p>}>
        <Tabla />
      </Suspense>
    </main>
  );
}

async function Tabla() {
  await connection();
  const rows = await listAdminProducts(db);
  if (rows.length === 0) return <p className="text-neutral-600">Aún no hay productos.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-neutral-200 text-neutral-500">
          <tr>
            <th className="py-2 pr-3 font-medium">Producto</th>
            <th className="py-2 pr-3 font-medium">Categoría</th>
            <th className="py-2 pr-3 text-right font-medium">Precio</th>
            <th className="py-2 pr-3 text-right font-medium">Variantes</th>
            <th className="py-2 text-right font-medium">Existencias</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.id} className="border-b border-neutral-100">
              <td className="py-2 pr-3">
                <Link href={`/admin/productos/${p.id}`} className="font-medium hover:underline">
                  {p.name}
                </Link>
                {p.variantCount === 0 && <span className="ml-2 text-xs text-amber-700">(oculto: sin variantes)</span>}
              </td>
              <td className="py-2 pr-3">{p.category}</td>
              <td className="py-2 pr-3 text-right tabular-nums">{formatPrice(p.priceCents)}</td>
              <td className="py-2 pr-3 text-right tabular-nums">{p.variantCount}</td>
              <td className={`py-2 text-right tabular-nums ${p.totalStock === 0 ? "text-red-700" : ""}`}>{p.totalStock}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
