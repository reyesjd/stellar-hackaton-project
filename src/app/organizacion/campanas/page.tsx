import Link from "next/link";
import CampaignCard from "@/components/CampaignCard";
import { db, getDemoOrg } from "@/lib/courses";

export default async function Page() {
  const org = await getDemoOrg();
  const campaigns = await db.campaign.findMany({
    where: { organizationId: org.id },
    include: { milestones: true, donations: { select: { amountCop: true } } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Mis campañas</h1>
        <p className="mt-1 text-suave">Una campaña es tu petición de apoyo: cuánto necesitas y en qué lo vas a gastar.</p>
      </div>
      <Link href="/organizacion/campanas/nueva" className="btn btn-primary">Crear una campaña</Link>
      {!campaigns.length && (
        <p className="rounded-2xl border-2 border-mango bg-amber-50 p-4 font-bold">Aún no tienes campañas. Crea la primera para pedir apoyo.</p>
      )}
      <ul className="space-y-8">
        {campaigns.map((c) => (
          <CampaignCard key={c.id} c={c} href={`/organizacion/campanas/${c.id}`} cta="Abrir campaña" />
        ))}
      </ul>
    </div>
  );
}
