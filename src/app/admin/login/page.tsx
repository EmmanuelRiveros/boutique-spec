import { FormaAdmin, inputAdmin } from "@/components/admin/forma-admin";
import { loginAction } from "../actions";

export const metadata = { title: "Acceso · Administración · Boutique" };

export default function LoginPage() {
  return (
    <main className="mx-auto w-full max-w-sm flex-1 p-6 sm:p-8">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">Administración</h1>
      <FormaAdmin action={loginAction} submit="Entrar">
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Contraseña</span>
          <input name="password" type="password" autoComplete="current-password" required className={inputAdmin} />
        </label>
      </FormaAdmin>
    </main>
  );
}
