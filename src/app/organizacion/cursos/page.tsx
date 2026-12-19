import Link from "next/link";
import { db, getDemoOrg, TOTAL_COURSES } from "@/lib/courses";

export default async function Page() {
  const org = await getDemoOrg();
  const courses = await db.course.findMany({
    orderBy: { order: "asc" },
    include: { progress: { where: { organizationId: org.id, passed: true } } },
  });
  const done = courses.filter((c) => c.progress.length).length;
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-emerald-800">Cursos</h1>
      <div className="space-y-1">
        <p className="text-sm text-stone-600">{done}/{TOTAL_COURSES} módulos aprobados</p>
        <progress className="h-2 w-full accent-emerald-600" value={done} max={TOTAL_COURSES} />
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((c) => (
          <li key={c.id} className="rounded-xl border border-amber-100 bg-white p-5 shadow-sm">
            <span className={`text-sm font-semibold ${c.progress.length ? "text-emerald-600" : "text-amber-600"}`}>
              {c.progress.length ? "Aprobado" : "Pendiente"}
            </span>
            <h2 className="mt-1 font-semibold text-stone-800">{c.title}</h2>
            <p className="mt-1 text-sm text-stone-600">{c.description}</p>
            <Link href={`/organizacion/cursos/${c.slug}`} className="mt-3 inline-block text-sm font-medium text-emerald-700 hover:underline">
              {c.progress.length ? "Repasar" : "Tomar curso"}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
