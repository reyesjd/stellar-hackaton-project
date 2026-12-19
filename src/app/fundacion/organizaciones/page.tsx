import Link from "next/link";
import { db, TOTAL_COURSES } from "@/lib/courses";
import { wrongRole } from "./WrongRole";

export const dynamic = "force-dynamic";

export default async function Page() {
  const bad = await wrongRole("fundacion");
  if (bad) return bad;
  const orgs = await db.organization.findMany({
    include: { progress: { where: { passed: true } }, campaigns: { include: { milestones: { select: { status: true } } } } },
    orderBy: { name: "asc" },
  });
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Organizaciones</h1>
        <p className="mt-1 text-suave">Las organizaciones que usan Renova: su capacitación, su sello y sus iniciativas.</p>
      </div>
      {orgs.length === 0 && <p className="rounded-2xl border-2 border-mango bg-amber-50 p-4 font-bold">Aún no hay organizaciones registradas.</p>}
      <ul className="space-y-4">
        {orgs.map((o) => {
          const review = o.campaigns.flatMap((c) => c.milestones).filter((m) => m.status === "submitted").length;
          return (
            <li key={o.id} className="space-y-2 rounded-2xl border-2 border-stone-300 bg-white p-5">
              <h2 className="text-2xl font-bold">{o.name}</h2>
              <ul className="text-suave">
                <li>Cursos aprobados: {o.progress.length} de {TOTAL_COURSES}</li>
                <li>Sello Renova: {o.sealTxHash ? "entregado" : "sin entregar"}</li>
                <li>Iniciativas: {o.campaigns.length}</li>
                <li className={review ? "font-bold text-ink" : ""}>Evidencias por revisar: {review}</li>
              </ul>
              <Link href={`/fundacion/organizaciones/${o.id}`} className="btn btn-primary">Ver organización</Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
