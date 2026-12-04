import Link from "next/link";
import { formatPrice } from "@/lib/catalogo";
import { getCachedHomeShowcase } from "@/lib/catalogo/cache";
import { CAMBIOS, PASOS_SDD, REPO_URL, TOTAL_PRUEBAS } from "@/lib/proyecto";

const totalRequisitos = CAMBIOS.reduce((n, c) => n + c.requisitos, 0);
const totalEscenarios = CAMBIOS.reduce((n, c) => n + c.escenarios, 0);

export default async function Home() {
  const { categories, featured } = await getCachedHomeShowcase();
  // La portada luce mejor con una prenda completa: un vestido si hay, si no la novedad más reciente.
  const hero = featured.find((p) => p.category === "Vestidos") ?? featured[0];

  return (
    <main className="flex-1">
      {/* Portada de la tienda */}
      <section className="border-b border-neutral-200 bg-stone-100 text-stone-900 dark:border-neutral-800 dark:bg-stone-900 dark:text-stone-100">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-6 py-16 sm:px-8 md:grid-cols-[1.1fr_1fr] md:py-24">
          <div>
            <p className="mb-4 text-sm uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400">Nueva temporada</p>
            <h1 className="text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
              Ropa para todos los días, hecha para durar.
            </h1>
            <p className="mt-5 max-w-md text-lg text-stone-600 dark:text-stone-300">
              Lino, seda y mezclilla en tallas CH a XG. Elige tu talla y color, y revisa las existencias al momento.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/catalogo"
                className="rounded-full bg-stone-900 px-6 py-3 text-white hover:bg-stone-700 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white"
              >
                Ver el catálogo
              </Link>
              <p className="rounded-full border border-dashed border-stone-400 px-4 py-2 text-sm">
                10 % en tu primera compra con <strong className="font-mono">BIENVENIDA10</strong>
              </p>
            </div>
          </div>
          {hero?.imageUrl && (
            <Link href={`/productos/${hero.slug}`} className="group relative mx-auto block w-full max-w-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={hero.imageUrl}
                alt={hero.name}
                className="aspect-[3/4] w-full rounded-2xl bg-stone-200 object-cover shadow-xl"
              />
              <span className="absolute bottom-4 left-4 rounded-full bg-white/90 px-4 py-1.5 text-sm text-stone-900 shadow">
                {hero.name} · {formatPrice(hero.priceCents)}
              </span>
            </Link>
          )}
        </div>
      </section>

      {/* Categorías */}
      <section className="mx-auto w-full max-w-6xl px-6 py-14 sm:px-8">
        <h2 className="mb-6 text-2xl font-semibold tracking-tight">Compra por categoría</h2>
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {categories.map((c) => (
            <li key={c.slug}>
              <Link href={`/catalogo?categoria=${c.slug}`} className="group relative block overflow-hidden rounded-xl">
                {c.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={c.imageUrl}
                    alt=""
                    className="aspect-square w-full bg-neutral-200 object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="aspect-square w-full bg-neutral-200" />
                )}
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 pt-10 text-white">
                  <span className="block text-lg font-medium">{c.name}</span>
                  <span className="text-sm text-white/80">
                    {c.productCount} {c.productCount === 1 ? "producto" : "productos"}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Novedades */}
      <section className="mx-auto w-full max-w-6xl px-6 pb-16 sm:px-8">
        <div className="mb-6 flex items-baseline justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-tight">Novedades</h2>
          <Link href="/catalogo" className="text-sm underline">
            Ver todo
          </Link>
        </div>
        <ul className="grid grid-cols-2 gap-6 md:grid-cols-4">
          {featured.map((p) => (
            <li key={p.slug}>
              <Link href={`/productos/${p.slug}`} className="group block">
                {p.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.imageUrl} alt={p.name} className="aspect-[3/4] w-full rounded-lg bg-neutral-200 object-cover" />
                ) : (
                  <div className="aspect-[3/4] w-full rounded-lg bg-neutral-200" />
                )}
                <p className="mt-2 text-xs uppercase tracking-wide text-neutral-500">{p.category}</p>
                <p className="font-medium group-hover:underline">{p.name}</p>
                <p className="text-neutral-600 dark:text-neutral-400">{formatPrice(p.priceCents)}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Cómo se construyó: proceso SDD */}
      <section id="como-se-construyo" className="bg-neutral-950 text-neutral-100">
        <div className="mx-auto w-full max-w-6xl px-6 py-16 sm:px-8">
          <p className="mb-2 text-sm uppercase tracking-[0.2em] text-emerald-400">Cómo se construyó</p>
          <h2 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
            Desarrollo guiado por specs: nada se programó sin una spec acordada.
          </h2>
          <p className="mt-4 max-w-2xl text-neutral-400">
            Cada parte de la tienda nació como un cambio de OpenSpec. La spec describe el comportamiento con escenarios
            WHEN / THEN, el equipo la aprueba, y cada escenario tiene su prueba automática.
          </p>

          <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-neutral-800 sm:grid-cols-4">
            {[
              [CAMBIOS.length, "cambios archivados"],
              [totalRequisitos, "requisitos"],
              [totalEscenarios, "escenarios WHEN / THEN"],
              [TOTAL_PRUEBAS, "pruebas automáticas"],
            ].map(([valor, etiqueta]) => (
              <div key={etiqueta} className="bg-neutral-900 p-5">
                <dt className="text-sm text-neutral-400">{etiqueta}</dt>
                <dd className="mt-1 text-4xl font-semibold tabular-nums">{valor}</dd>
              </div>
            ))}
          </dl>

          <h3 className="mt-14 mb-4 text-lg font-medium">El ciclo de cada cambio</h3>
          <ol className="grid gap-3 sm:grid-cols-5">
            {PASOS_SDD.map((p, i) => (
              <li key={p.titulo} className="rounded-lg border border-neutral-800 p-4">
                <span className="font-mono text-sm text-emerald-400">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-1 font-medium">{p.titulo}</p>
                <p className="mt-1 text-sm text-neutral-400">{p.detalle}</p>
              </li>
            ))}
          </ol>

          <h3 className="mt-14 mb-4 text-lg font-medium">Los seis cambios, en orden</h3>
          <ol className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {CAMBIOS.map((c, i) => (
              <li key={c.slug} className="flex flex-col rounded-lg border border-neutral-800 bg-neutral-900 p-5">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-medium">
                    <span className="mr-2 font-mono text-neutral-500">{i + 1}</span>
                    {c.titulo}
                  </p>
                  <code className="text-xs text-neutral-500">{c.slug}</code>
                </div>
                <p className="mt-2 flex-1 text-sm text-neutral-400">{c.resumen}</p>
                <p className="mt-4 text-xs text-neutral-500">
                  {c.requisitos} requisitos · {c.escenarios} escenarios
                </p>
                {c.modifica && (
                  <p className="mt-2 w-fit rounded bg-amber-400/10 px-2 py-1 text-xs text-amber-300">
                    MODIFIED: cambia la spec archivada de <code>{c.modifica}</code>
                  </p>
                )}
              </li>
            ))}
          </ol>

          <div className="mt-12 flex flex-wrap gap-4">
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-white px-6 py-3 text-neutral-900 hover:bg-neutral-200"
            >
              Ver specs y código en GitHub
            </a>
            <a
              href={`${REPO_URL}/tree/main/openspec/changes/archive`}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-neutral-700 px-6 py-3 hover:bg-neutral-900"
            >
              Carpeta de cambios archivados
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
