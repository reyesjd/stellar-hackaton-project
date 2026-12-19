import Link from "next/link";
import { db, getDemoOrg } from "@/lib/courses";
import { formatCop } from "@/lib/trm";
import { readChain } from "@/app/campanas/onchain";
import { stepState } from "@/lib/milestones";
import { wrongRole } from "@/app/fundacion/organizaciones/WrongRole";

export const dynamic = "force-dynamic";

export default async function Page() {
  const bad = await wrongRole("organizacion");
  if (bad) return bad;
  const org = await getDemoOrg();
  const cs = await db.campaign.findMany({
    where: { organizationId: org.id, status: "active" },
    include: { milestones: { orderBy: { order: "asc" } } },
    orderBy: { createdAt: "desc" },
  });
  const items = (
    await Promise.all(
      cs.map(async (c) => {
        const chain = await readChain(c.escrowContractId);
        return c.milestones.flatMap((m) => {
          const s = stepState(c, c.milestones, m, chain).state;
          return s === "ready" || s === "rejected" ? [{ c, m, rejected: s === "rejected" }] : [];
        });
      }),
    )
  ).flat();
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Evidencias pendientes</h1>
        <p className="mt-1 text-suave">Compras o actividades para las que ya puedes subir tus comprobantes, o que la fundación pidió corregir.</p>
      </div>
      {items.length === 0 && (
        <p className="rounded-2xl border-2 border-reciclaje bg-white p-4 font-bold">No tienes nada pendiente por ahora. Cuando lleguen donaciones y un hito esté listo, te avisaremos aquí.</p>
      )}
      <ul className="space-y-4">
        {items.map(({ c, m, rejected }) => (
          <li key={m.id} className={`space-y-2 rounded-2xl border-2 bg-white p-5 ${rejected ? "border-mango" : "border-reciclaje"}`}>
            <p className="text-sm text-suave">{c.title}</p>
            <h2 className="text-xl font-bold">{m.title} · {formatCop(m.amountCop)}</h2>
            <p className="font-bold">{rejected ? "La fundación pidió correcciones" : "Listo para subir evidencia"}</p>
            {rejected && m.rejectionReason && <p>Motivo: {m.rejectionReason}</p>}
            <Link href={`/organizacion/campanas/${c.id}`} className="btn btn-primary">{rejected ? "Corregir y reenviar" : "Subir evidencia"}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
