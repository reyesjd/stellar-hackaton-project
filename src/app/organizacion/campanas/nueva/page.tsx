import Link from "next/link";
import { getDemoOrg } from "@/lib/courses";
import NewForm from "./NewForm";

export default async function Page() {
  const org = await getDemoOrg();
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Link href="/organizacion/campanas" className="text-sm font-bold text-emerald-700 underline">Volver a mis campañas</Link>
        <h1 className="mt-2 text-3xl font-bold">Crear una campaña</h1>
        <p className="mt-1 text-suave">Cuéntanos qué necesitas y en qué lo vas a gastar. Se guarda como borrador: podrás revisarla antes de publicarla.</p>
      </div>
      {org.sealTxHash ? (
        <NewForm />
      ) : (
        <div className="space-y-2 rounded-2xl border-2 border-mango bg-amber-50 p-5">
          <p className="text-xl font-bold">Todavía no puedes crear campañas</p>
          <p>Primero necesitas el Sello Renova. La fundación lo entrega cuando apruebas los 3 cursos de capacitación.</p>
          <Link href="/organizacion/cursos" className="btn btn-primary">Ir a mis cursos</Link>
        </div>
      )}
    </div>
  );
}
