import Link from "next/link";
import { db, getDemoOrg, TOTAL_COURSES } from "@/lib/courses";

export default async function Page() {
  const org = await getDemoOrg();
  const courses = await db.course.findMany({
    orderBy: { order: "asc" },
    include: { progress: { where: { organizationId: org.id, passed: true } } },
  });
  const done = courses.filter((c) => c.progress.length).length;
  const nextId = courses.find((c) => !c.progress.length)?.id;
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Mis cursos</h1>
        <p className="mt-1 text-suave">Cada curso tiene lecciones para leer y unas preguntas al final. Cuando apruebes los {TOTAL_COURSES}, la fundación te entrega el Sello Renova.</p>
      </div>
      <div className="space-y-1">
        <p className="font-bold">Aprobaste {done} de {TOTAL_COURSES} cursos</p>
        <progress className="h-3 w-full accent-emerald-600" value={done} max={TOTAL_COURSES} aria-label={`${done} de ${TOTAL_COURSES} cursos aprobados`} />
      </div>
      <ul className="space-y-3">
        {courses.map((c) => {
          const ok = c.progress.length > 0;
          return (
            <li key={c.id} className={`space-y-2 rounded-2xl border-2 bg-white p-5 ${ok ? "border-reciclaje" : c.id === nextId ? "border-mango" : "border-stone-300"}`}>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl font-bold">{c.title}</h2>
                <span className={`rounded-full px-2.5 py-0.5 text-sm font-bold ${ok ? "bg-reciclaje text-white" : "bg-stone-300 text-tinta"}`}>{ok ? "\u2713 Aprobado" : "Pendiente"}</span>
              </div>
              <p className="text-suave">{c.description}</p>
              <Link href={`/organizacion/cursos/${c.slug}`} className={`btn ${c.id === nextId ? "btn-primary" : "!border-caribe bg-white !text-emerald-700"}`}>
                {ok ? "Repasar este curso" : c.id === nextId ? "Empezar este curso" : "Abrir este curso"}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
