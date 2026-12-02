import Link from "next/link";
import { logoutAction } from "../actions";

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-6xl flex-1 p-6 sm:p-8">
      <nav className="mb-6 flex flex-wrap items-center gap-4 border-b border-neutral-200 pb-3 text-sm">
        <Link href="/admin" className="font-semibold">
          Administración
        </Link>
        <Link href="/admin/productos" className="hover:underline">
          Productos
        </Link>
        <Link href="/admin/pedidos" className="hover:underline">
          Pedidos
        </Link>
        <span className="flex-1" />
        <form action={logoutAction}>
          <button type="submit" className="underline">
            Cerrar sesión
          </button>
        </form>
      </nav>
      {children}
    </div>
  );
}
