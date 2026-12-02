import { inputAdmin } from "./forma-admin";

type Producto = {
  name: string;
  slug: string;
  description: string;
  priceCents: number;
  categoryId: number;
  images: string[];
};

/** Campos del alta/edición de producto (componente de servidor dentro de FormaAdmin). */
export function CamposProducto({
  categorias,
  producto,
}: {
  categorias: { id: number; name: string }[];
  producto?: Producto;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Nombre</span>
        <input name="nombre" required defaultValue={producto?.name} className={inputAdmin} />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Slug (URL)</span>
        <input name="slug" required pattern="[a-z0-9-]+" defaultValue={producto?.slug} className={inputAdmin} />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Precio (MXN)</span>
        <input
          name="precio"
          required
          inputMode="decimal"
          placeholder="450.00"
          defaultValue={producto ? (producto.priceCents / 100).toFixed(2) : undefined}
          className={inputAdmin}
        />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Categoría</span>
        <select name="categoria" required defaultValue={producto?.categoryId} className={inputAdmin}>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm sm:col-span-2">
        <span className="mb-1 block font-medium">Descripción</span>
        <textarea name="descripcion" rows={3} defaultValue={producto?.description} className={inputAdmin} />
      </label>
      <label className="block text-sm sm:col-span-2">
        <span className="mb-1 block font-medium">Imágenes (una URL por línea)</span>
        <textarea name="imagenes" rows={3} defaultValue={producto?.images.join("\n")} className={inputAdmin} />
      </label>
    </div>
  );
}
