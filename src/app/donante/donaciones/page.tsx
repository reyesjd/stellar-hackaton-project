import Link from "next/link";
import { db } from "@/lib/courses";
import { formatCop } from "@/lib/trm";
import { readChain } from "@/app/campanas/onchain";
import { moneyCop } from "@/lib/milestones";
import MoneyBar from "@/components/MoneyBar";
import { wrongRole } from "@/app/fundacion/organizaciones/WrongRole";

export const dynamic = "force-dynamic";

export default async function Page() {
  const bad = await wrongRole("donante");
  if (bad) return bad;
  const donor = await db.donor.findFirst();
  const ds = donor
    ? await db.donation.findMany({
        where: { donorId: donor.id },
        include: { campaign: { include: { organization: true, milestones: true, donations: { select: { amountCop: true } } } } },
        orderBy: { createdAt: "desc" },
      })
    : [];
  const rows = await Promise.all(
    ds.map(async (d) => {
      const c = d.campaign;
      const m = moneyCop(c.milestones, await readChain(c.escrowContractId), c.donations.reduce((a, x) => a + x.amountCop, 0));
      return { d, m, paid: c.milestones.filter((x) => x.status === "released").length };
    }),
  );
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Mis donaciones</h1>
        <p className="mt-1 text-suave">Aquí ves lo que donaste y a dónde fue tu dinero.</p>
      </div>
      {rows.length === 0 && (
        <p className="rounded-2xl border-2 border-mango bg-amber-50 p-4 font-bold">
          Aún no has donado. <Link href="/donante" className="underline">Mira las campañas que puedes apoyar.</Link>
        </p>
      )}
      <ul className="space-y-6">
        {rows.map(({ d, m, paid }) => (
          <li key={d.id} className="space-y-3 rounded-2xl border-2 border-stone-300 bg-white p-5">
            <p className="text-sm text-suave">{d.createdAt.toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" })}</p>
            <h2 className="text-2xl font-bold">{d.campaign.title}</h2>
            <p className="text-suave">{d.campaign.organization.name}</p>
            <p className="text-xl font-bold">Donaste {formatCop(d.amountCop)}</p>
            <p>
              A dónde fue el dinero: {paid} de {d.campaign.milestones.length} compras o actividades ya fueron pagadas a la organización.
              {d.campaign.milestones.length - paid > 0 && ` Las otras ${d.campaign.milestones.length - paid} siguen protegidas hasta que se demuestre su gasto.`}
            </p>
            <MoneyBar raised={m.raised} released={m.released} goal={m.goal} />
            <div className="flex flex-wrap gap-3">
              <Link href={`/certificado/${d.id}`} className="btn btn-primary">Ver mi certificado</Link>
              <Link href={`/campanas/${d.campaignId}`} className="btn !border-caribe bg-white !text-emerald-700">Ver la campaña</Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
