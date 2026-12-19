import Link from "next/link";
import { getOrgCourseProgress } from "@/lib/courses";

export default async function Page() {
  const rows = await getOrgCourseProgress();
  const ready = rows.filter((r) => !r.sealGrantedAt && r.passed === r.total);
  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Panel de la fundación</h1>
        <p className="mt-1 text-suave">Aquí ves el avance de cada organización, entregas el Sello Renova y revisas la evidencia de las campañas.</p>
      </div>
      <section className="space-y-3 rounded-2xl border-2 border-mango bg-amber-50 p-5" aria-labelledby="ahora">
        <h2 id="ahora" className="text-2xl font-bold">
          {ready.length ? `${ready.length} organización(es) lista(s) para recibir el sello` : "No hay sellos pendientes"}
        </h2>
        <p>{ready.length ? ready.map((r) => r.name).join(", ") : "Cuando una organización apruebe todos los cursos, aparecerá aquí."}</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/fundacion/sello" className={`btn ${ready.length ? "btn-primary" : "!border-caribe bg-white !text-emerald-700"}`}>Entregar sellos</Link>
          <Link href="/fundacion/campanas" className={`btn ${ready.length ? "!border-caribe bg-white !text-emerald-700" : "btn-primary"}`}>Revisar evidencias de campañas</Link>
        </div>
      </section>
      <section aria-labelledby="avance" className="space-y-3">
        <h2 id="avance" className="text-2xl font-bold">Avance de las organizaciones</h2>
        {rows.length === 0 && <p className="rounded-2xl border-2 border-mango bg-amber-50 p-4 font-bold">Aún no hay organizaciones registradas.</p>}
        <ul className="space-y-3">
          {rows.map((r) => (
            <li key={r.id} className="rounded-2xl border-2 border-stone-300 bg-white p-4">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="text-lg font-bold">{r.name}</h3>
                <span className={`rounded-full px-2.5 py-0.5 text-sm font-bold ${r.sealGrantedAt ? "bg-reciclaje text-white" : r.passed === r.total ? "bg-mango text-tinta" : "bg-stone-300 text-tinta"}`}>
                  {r.sealGrantedAt ? "\u2713 Sello otorgado" : r.passed === r.total ? "Lista para el sello" : `Faltan ${r.total - r.passed} curso(s)`}
                </span>
              </div>
              <p className="text-suave">
                {r.passed} de {r.total} cursos aprobados. Último curso aprobado: {r.lastPassedAt?.toLocaleDateString("es-CO") ?? "ninguno todavía"}.
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
