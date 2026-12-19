import Link from "next/link";
import { getOrgCourseProgress } from "@/lib/courses";

export const dynamic = "force-dynamic";

export default async function Page() {
  const rows = await getOrgCourseProgress();
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Organizaciones comunitarias</h1>
        <p className="mt-1 text-suave">Estos son los grupos que se capacitan con Renova. Las que tienen el Sello Renova ya pueden pedir donaciones.</p>
      </div>
      {rows.length === 0 && <p className="rounded-2xl border-2 border-mango bg-amber-50 p-4 font-bold">Aún no hay organizaciones registradas.</p>}
      <ul className="space-y-3">
        {rows.map((o) => (
          <li key={o.id} className="space-y-2 rounded-2xl border-2 border-stone-300 bg-white p-5">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-xl font-bold">{o.name}</h2>
              {o.sealGrantedAt && <span className="rounded-full bg-reciclaje px-2.5 py-0.5 text-sm font-bold text-white">{"\u2713"} Sello Renova</span>}
            </div>
            <p className="text-suave">{o.passed} de {o.total} cursos aprobados</p>
            <Link href={`/organizaciones/${o.id}`} className="btn !border-caribe bg-white !text-emerald-700">Ver perfil de {o.name}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
