import Link from "next/link";
import { notFound } from "next/navigation";
import CampaignCard from "@/components/CampaignCard";
import SealBadge from "@/components/SealBadge";
import { db, TOTAL_COURSES } from "@/lib/courses";
import { readChain } from "@/app/campanas/onchain";
import { stepState } from "@/lib/milestones";
import { wrongRole } from "../WrongRole";

export const dynamic = "force-dynamic";
const date = (d: Date) => d.toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" });

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const bad = await wrongRole("fundacion");
  if (bad) return bad;
  const { id } = await params;
  const o = await db.organization.findUnique({
    where: { id },
    include: {
      campaigns: {
        orderBy: { createdAt: "desc" },
        include: { milestones: { orderBy: { order: "asc" } }, donations: { select: { amountCop: true } } },
      },
    },
  });
  if (!o) notFound();
  const courses = await db.course.findMany({ orderBy: { order: "asc" }, include: { progress: { where: { organizationId: id } } } });
  const passed = courses.filter((c) => c.progress[0]?.passed).length;
  const stats = await Promise.all(
    o.campaigns.map(async (c) => {
      const chain = await readChain(c.escrowContractId);
      const st = c.milestones.map((m) => stepState(c, c.milestones, m, chain).state);
      const n = (s: string[]) => st.filter((x) => s.includes(x)).length;
      return { c, paid: n(["paid"]), review: n(["review"]), waiting: n(["waiting"]), toReview: c.milestones.filter((m) => m.status === "submitted" || m.status === "approved").length };
    }),
  );
  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <Link href="/fundacion/organizaciones" className="text-sm font-bold text-emerald-700 underline">Volver a organizaciones</Link>
        <h1 className="mt-2 text-3xl font-bold">{o.name}</h1>
        <p className="mt-1 text-suave">{o.description}</p>
        <p className="text-sm text-suave">Registrada el {date(o.createdAt)}</p>
      </div>

      <section className="space-y-2">
        <h2 className="text-2xl font-bold">Capacitación</h2>
        <p className="text-suave">{passed} de {TOTAL_COURSES} cursos aprobados</p>
        <ul className="space-y-1">
          {courses.map((c) => {
            const p = c.progress[0];
            return (
              <li key={c.id}>
                {p?.passed ? "\u2713" : "\u2022"} {c.title}: {p?.passed ? `aprobado${p.passedAt ? ` el ${date(p.passedAt)}` : ""}` : "pendiente"}
              </li>
            );
          })}
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-2xl font-bold">Sello Renova</h2>
        {o.sealTxHash ? <SealBadge granted txHash={o.sealTxHash} publicKey={o.stellarPublicKey} /> : <p>Sin entregar.</p>}
        <Link href="/fundacion/sello" className="btn !border-caribe bg-white !text-emerald-700">{o.sealTxHash ? "Retirar el sello" : "Entregar el sello"}</Link>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Iniciativas de esta organización</h2>
        {stats.length === 0 && <p className="rounded-2xl border-2 border-mango bg-amber-50 p-4 font-bold">Esta organización aún no ha creado iniciativas.</p>}
        <div className="space-y-8">
          {stats.map(({ c, paid, review, waiting, toReview }) => (
            <div key={c.id} className="space-y-2">
              <ul><CampaignCard c={c} href={`/campanas/${c.id}`} cta="Ver página pública" /></ul>
              <p className="text-suave">
                Hitos: {paid} pagados, {review} en revisión, {waiting} esperando fondos (de {c.milestones.length}).
              </p>
              {toReview > 0 && <Link href={`/fundacion/campanas/${c.id}`} className="btn btn-primary">Revisar evidencias</Link>}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
