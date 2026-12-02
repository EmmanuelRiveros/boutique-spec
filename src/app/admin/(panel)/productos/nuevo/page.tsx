import { Suspense } from "react";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { FormaAdmin } from "@/components/admin/forma-admin";
import { CamposProducto } from "@/components/admin/campos-producto";
import { createProductAction } from "../../../actions";

export const metadata = { title: "Nuevo producto · Administración · Boutique" };

export default function NuevoProducto() {
  return (
    <main className="max-w-3xl">
      <h1 className="mb-2 text-3xl font-semibold tracking-tight">Nuevo producto</h1>
      <p className="mb-6 text-sm text-neutral-600">
        El producto no aparece en el catálogo hasta que tenga al menos una variante (se agregan en el siguiente paso).
      </p>
      <Suspense fallback={<p className="text-neutral-500">Cargando…</p>}>
        <Formulario />
      </Suspense>
    </main>
  );
}

async function Formulario() {
  await connection();
  const categorias = await db.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
  return (
    <FormaAdmin action={createProductAction} submit="Crear producto">
      <CamposProducto categorias={categorias} />
    </FormaAdmin>
  );
}
