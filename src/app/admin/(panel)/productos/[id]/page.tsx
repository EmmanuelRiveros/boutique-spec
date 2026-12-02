import Link from "next/link";
import { Suspense } from "react";
import { db } from "@/lib/db";
import { SIZES } from "@/lib/catalogo";
import { FormaAdmin, inputAdmin } from "@/components/admin/forma-admin";
import { CamposProducto } from "@/components/admin/campos-producto";
import {
  createVariantAction,
  deleteProductAction,
  deleteVariantAction,
  setStockAction,
  updateProductAction,
} from "../../../actions";

export const metadata = { title: "Editar producto · Administración · Boutique" };

export default function EditarProducto({ params }: PageProps<"/admin/productos/[id]">) {
  return (
    <main className="max-w-4xl">
      <Suspense fallback={<p className="text-neutral-500">Cargando…</p>}>
        <Editor params={params} />
      </Suspense>
    </main>
  );
}

async function Editor({ params }: { params: PageProps<"/admin/productos/[id]">["params"] }) {
  const id = Number((await params).id);
  const [p, categorias] = await Promise.all([
    Number.isSafeInteger(id)
      ? db.product.findUnique({
          where: { id },
          include: {
            images: { orderBy: { position: "asc" } },
            variants: { orderBy: [{ size: "asc" }, { color: "asc" }] },
          },
        })
      : null,
    db.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  if (!p) {
    return (
      <p>
        Producto no encontrado. <Link href="/admin/productos" className="underline">Volver</Link>
      </p>
    );
  }

  const variants = [...p.variants].sort(
    (a, b) => SIZES.indexOf(a.size) - SIZES.indexOf(b.size) || a.color.localeCompare(b.color, "es"),
  );

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">{p.name}</h1>
        {p.variants.length > 0 ? (
          <Link href={`/productos/${p.slug}`} className="text-sm underline">
            Ver en la tienda
          </Link>
        ) : (
          <span className="text-sm text-amber-700">Oculto en el catálogo: agrega una variante.</span>
        )}
      </div>

      <section>
        <h2 className="mb-3 text-lg font-medium">Datos del producto</h2>
        <FormaAdmin action={updateProductAction} submit="Guardar cambios">
          <input type="hidden" name="id" value={p.id} />
          <CamposProducto
            categorias={categorias}
            producto={{ ...p, images: p.images.map((i) => i.url) }}
          />
        </FormaAdmin>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-medium">Variantes y existencias</h2>
        {variants.length === 0 ? (
          <p className="mb-4 text-sm text-neutral-600">Sin variantes.</p>
        ) : (
          <ul className="mb-6 divide-y divide-neutral-200 rounded-lg border border-neutral-200">
            {variants.map((v) => (
              <li key={v.id} className="flex flex-wrap items-center gap-4 p-3 text-sm">
                <span className="w-48">
                  <strong>{v.size}</strong> · {v.color}
                  <span className="block text-xs text-neutral-500">{v.sku}</span>
                </span>
                <FormaAdmin action={setStockAction} submit="Guardar" inline>
                  <input type="hidden" name="variantId" value={v.id} />
                  <label className="flex items-center gap-2">
                    Existencias
                    <input
                      name="stock"
                      type="number"
                      min={0}
                      step={1}
                      defaultValue={v.stock}
                      key={v.stock}
                      className="w-20 rounded border border-neutral-300 bg-white px-2 py-1 text-neutral-900"
                    />
                  </label>
                </FormaAdmin>
                <form action={deleteVariantAction} className="ml-auto">
                  <input type="hidden" name="variantId" value={v.id} />
                  <button type="submit" className="text-red-700 underline">
                    Eliminar
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
        <h3 className="mb-2 font-medium">Agregar variante</h3>
        <FormaAdmin action={createVariantAction} submit="Agregar variante" className="grid items-end gap-3 sm:grid-cols-5">
          <input type="hidden" name="productId" value={p.id} />
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Talla</span>
            <select name="talla" className={inputAdmin}>
              {SIZES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Color</span>
            <input name="color" required className={inputAdmin} />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">SKU</span>
            <input name="sku" required className={inputAdmin} />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Existencias</span>
            <input name="stock" type="number" min={0} step={1} defaultValue={0} className={inputAdmin} />
          </label>
        </FormaAdmin>
      </section>

      <section className="rounded-lg border border-red-200 p-4">
        <h2 className="mb-2 font-medium text-red-800">Eliminar producto</h2>
        <p className="mb-3 text-sm text-neutral-600">
          Se borran sus variantes y sale de los carritos. Los pedidos ya registrados conservan su información.
        </p>
        <form action={deleteProductAction}>
          <input type="hidden" name="id" value={p.id} />
          <button type="submit" className="rounded bg-red-700 px-3 py-1.5 text-sm text-white hover:bg-red-600">
            Eliminar producto
          </button>
        </form>
      </section>
    </div>
  );
}
