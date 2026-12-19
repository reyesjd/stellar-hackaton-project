import CampaignCard from "@/components/CampaignCard";
import { db } from "@/lib/courses";

export const dynamic = "force-dynamic";

export default async function Page() {
  const [campaigns, donor] = await Promise.all([
    db.campaign.findMany({
      where: { status: "active" },
      include: { organization: true, milestones: true, donations: { select: { amountCop: true } } },
      orderBy: { createdAt: "desc" },
    }),
    db.donor.findFirst(),
  ]);
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Campañas que puedes apoyar</h1>
        <p className="mt-1 text-suave">Elige una campaña y dona. Tu aporte queda protegido en custodia y se entrega a la organización solo cuando demuestra cómo lo gastó.</p>
      </div>
      <p className={`rounded-2xl border-2 p-3 font-bold ${donor?.kycVerified ? "border-reciclaje" : "border-mango bg-amber-50"}`}>
        {donor?.kycVerified
          ? `\u2713 ${donor.alias}: tu identidad ya fue verificada, puedes donar.`
          : "Antes de donar, la fundación debe verificar tu identidad. Es un requisito para prevenir el lavado de activos."}
      </p>
      {campaigns.length === 0 && <p className="rounded-2xl border-2 border-mango bg-amber-50 p-4 font-bold">Todavía no hay campañas activas. Vuelve pronto para apoyar una.</p>}
      <ul className="space-y-8">
        {campaigns.map((c) => (
          <CampaignCard key={c.id} c={c} subtitle={c.organization.name} href={`/donante/campanas/${c.id}`} cta="Ver la campaña y donar" primary />
        ))}
      </ul>
    </div>
  );
}
