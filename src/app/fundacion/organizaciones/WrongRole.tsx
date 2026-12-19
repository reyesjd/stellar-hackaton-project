import Link from "next/link";
import { getRole, type Role } from "@/lib/role";

const NAME: Record<Role, string> = { fundacion: "Fundación", organizacion: "Organización", donante: "Donante" };

// Devuelve el aviso si la cookie de rol no corresponde; null si puede ver la página.
export async function wrongRole(need: Role) {
  if ((await getRole()) === need) return null;
  return (
    <div className="max-w-2xl rounded-2xl border-2 border-mango bg-amber-50 p-5">
      <p className="font-bold">Esta página es solo para el perfil {NAME[need]}.</p>
      <p className="mt-1">
        <Link href="/" className="font-bold text-emerald-700 underline">Cambiar de perfil</Link>
      </p>
    </div>
  );
}
