import Link from "next/link";
import { notFound } from "next/navigation";
import CampaignCard from "@/components/CampaignCard";
import SealBadge from "@/components/SealBadge";
import { db, getOrgCourseProgress } from "@/lib/courses";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = await db.organization.findUnique({
    where: { id },
    include: {
      campaigns: {
        where: { status: { not: "draft" } },
        include: { milestones: true, donations: { select: { amountCop: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  if (!o) notFound();
  const p = (await getOrgCourseProgress()).find((x) => x.id === id)!;
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Link href="/organizaciones" className="text-sm font-bold text-emerald-700 underline">Volver a las organizaciones</Link>
        <h1 className="mt-2 text-3xl font-bold">{o.name}</h1>
        <p className="mt-1 text-suave">{o.description}</p>
      </div>
      <p className="font-bold">{p.passed} de {p.total} cursos de capacitación aprobados</p>
      {o.sealGrantedAt && (
        <>
          <SealBadge granted txHash={o.sealTxHash} publicKey={o.stellarPublicKey} />
          {o.stellarPublicKey && <Link href={`/verificar/${o.stellarPublicKey}`} className="font-bold text-emerald-700 underline">Comprobar el sello por tu cuenta</Link>}
        </>
      )}
      <section aria-labelledby="camp" className="space-y-4">
        <h2 id="camp" className="text-2xl font-bold">Campañas de esta organización</h2>
        {o.campaigns.length === 0 && <p className="rounded-2xl border-2 border-mango bg-amber-50 p-4 font-bold">Esta organización aún no tiene campañas publicadas.</p>}
        <ul className="space-y-8">
          {o.campaigns.map((c) => (
            <CampaignCard key={c.id} c={c} href={`/campanas/${c.id}`} cta="Ver a dónde fue el dinero" />
          ))}
        </ul>
      </section>
    </div>
  );
}
