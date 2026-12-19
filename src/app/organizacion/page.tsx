import Link from "next/link";
import { getDemoOrg, getOrgCourseProgress } from "@/lib/courses";

const OUTLINE = "btn !border-caribe bg-white !text-emerald-700";

export default async function Page() {
  const org = await getDemoOrg();
  const p = (await getOrgCourseProgress()).find((o) => o.id === org.id)!;
  const allDone = p.passed === p.total;
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{org.name}</h1>
        <p className="mt-1 text-suave">Este es tu espacio. Aquí te capacitas, recibes el Sello Renova y pides apoyo con tus campañas.</p>
      </div>

      <section className="space-y-3 rounded-2xl border-2 border-mango bg-amber-50 p-5" aria-labelledby="ahora">
        <h2 id="ahora" className="text-2xl font-bold">
          {org.sealTxHash ? "Ya puedes pedir apoyo" : allDone ? "Esperando el sello de la fundación" : "Tu siguiente paso: completar los cursos"}
        </h2>
        <p>
          {org.sealTxHash
            ? "Tienes el Sello Renova. Crea una campaña para contar qué necesitas y en qué lo vas a gastar."
            : allDone
              ? "Aprobaste todos los cursos. La fundación revisará tu avance y te entregará el Sello Renova. No tienes que hacer nada más por ahora."
              : `Aprobaste ${p.passed} de ${p.total} cursos. Con los ${p.total} cursos aprobados la fundación te entrega el Sello Renova, que te permite crear campañas.`}
        </p>
        <progress className="h-3 w-full accent-emerald-600" value={p.passed} max={p.total} aria-label={`${p.passed} de ${p.total} cursos aprobados`} />
        {org.sealTxHash ? (
          <Link href="/organizacion/campanas/nueva" className="btn btn-primary">Crear una campaña</Link>
        ) : (
          <Link href="/organizacion/cursos" className={allDone ? OUTLINE : "btn btn-primary"}>{allDone ? "Repasar los cursos" : "Ir a mis cursos"}</Link>
        )}
      </section>

      {org.sealTxHash && (
        <p className="font-bold">{"\u2713"} Sello Renova otorgado. <Link href="/cuenta" className="text-emerald-700 underline">Ver en mi cuenta</Link></p>
      )}

      <p><Link href="/organizacion/campanas" className="font-bold text-emerald-700 underline">Ver mis campañas</Link></p>
    </div>
  );
}
