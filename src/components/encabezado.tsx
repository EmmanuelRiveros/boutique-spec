import Link from "next/link";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { CART_COOKIE, findCartByToken } from "@/lib/carrito";

export function Encabezado() {
  return (
    <header className="border-b border-neutral-200">
      <nav className="mx-auto flex w-full max-w-6xl items-center gap-6 px-6 py-3 sm:px-8">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Boutique
        </Link>
        <Link href="/catalogo" className="text-sm hover:underline">
          Catálogo
        </Link>
        <span className="flex-1" />
        <Link href="/carrito" className="text-sm hover:underline">
          Carrito (
          <Suspense fallback="0">
            <ContadorCarrito />
          </Suspense>
          )
        </Link>
      </nav>
    </header>
  );
}

async function ContadorCarrito() {
  const cart = await findCartByToken(db, (await cookies()).get(CART_COOKIE)?.value);
  if (!cart) return "0";
  const { _sum } = await db.cartItem.aggregate({ where: { cartId: cart.id }, _sum: { quantity: true } });
  return String(_sum.quantity ?? 0);
}
