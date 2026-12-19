import Link from "next/link";
import { db } from "@/lib/courses";

export const dynamic = "force-dynamic";

export default async function Page() {
  const cs = await db.campaign.findMany({
    where: { status: "active" },
    include: { organization: true, milestones: true },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Evidencias por revisar</h1>
        <p className="mt-1 text-suave">Abre una campaña para aprobar o rechazar la evidencia de un hito y liberar el pago. Las que tienen trabajo pendiente salen primero.</p>
      </div>
      {cs.length === 0 && <p className="rounded-2xl border-2 border-mango bg-amber-50 p-4 font-bold">No hay campañas activas. Cuando una organización publique una, aparecerá aquí.</p>}
      <ul className="space-y-3">
        {cs
          .map((c) => ({ c, n: c.milestones.filter((m) => m.status === "submitted").length, a: c.milestones.filter((m) => m.status === "approved").length }))
          .sort((x, y) => y.n + y.a - (x.n + x.a))
          .map(({ c, n, a }) => (
            <li key={c.id} className={`space-y-2 rounded-2xl border-2 bg-white p-5 ${n + a ? "border-mango" : "border-stone-300"}`}>
              <h2 className="text-xl font-bold">{c.title}</h2>
              <p className="text-suave">{c.organization.name}</p>
              <p className="font-bold">
                {n + a === 0 ? "Nada pendiente por ahora." : [n && `${n} evidencia(s) por revisar`, a && `${a} pago(s) por liberar`].filter(Boolean).join(" y ")}
              </p>
              <Link href={`/fundacion/campanas/${c.id}`} className={`btn ${n + a ? "btn-primary" : "!border-caribe bg-white !text-emerald-700"}`}>
                {n ? "Revisar evidencias" : a ? "Liberar pagos" : "Ver campaña"}
              </Link>
            </li>
          ))}
      </ul>
    </div>
  );
}
