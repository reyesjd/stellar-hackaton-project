import { notFound } from "next/navigation";
import { db } from "@/lib/courses";
import { getRole } from "@/lib/role";
import { getTrm } from "@/lib/trm";
import { readChain } from "@/app/campanas/onchain";
import { moneyCop } from "@/lib/milestones";
import MoneyBar from "@/components/MoneyBar";
import DonateForm from "./DonateForm";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [c, donor, trm, role] = await Promise.all([
    db.campaign.findUnique({ where: { id }, include: { organization: true, milestones: { orderBy: { order: "asc" } }, donations: { select: { amountCop: true } } } }),
    db.donor.findFirst(),
    getTrm(),
    getRole(),
  ]);
  if (!c || c.status !== "active") notFound();
  const money = moneyCop(c.milestones, await readChain(c.escrowContractId), c.donations.reduce((a, d) => a + d.amountCop, 0));
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{c.title}</h1>
        <p className="font-bold text-emerald-700">{c.organization.name}</p>
        <p className="mt-2 text-suave">{c.description}</p>
      </div>
      <MoneyBar raised={money.raised} released={money.released} goal={money.goal} />
      <DonateForm campaignId={c.id} origin="donor" label="Haz tu donación" trm={trm.valor}
        blocked={donor?.kycVerified ? undefined : "Antes de donar, la fundación debe verificar tu identidad (es un requisito para prevenir el lavado de activos). Cuando te verifiquen, vuelve a esta página."} />
      {role === "fundacion" && <DonateForm campaignId={c.id} origin="foundation" label="Aporte de la fundación" trm={trm.valor} />}
    </div>
  );
}
