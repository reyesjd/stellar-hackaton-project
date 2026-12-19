import Link from "next/link";
import { notFound } from "next/navigation";
import { db, getDemoOrg } from "@/lib/courses";
import { formatCop } from "@/lib/trm";
import { readChain, EXPLORER } from "@/app/campanas/onchain";
import { canSubmitEvidence, moneyCop, stepState } from "@/lib/milestones";
import MilestoneSteps, { type StepItem } from "@/components/MilestoneSteps";
import MoneyBar from "@/components/MoneyBar";
import PublishForm from "./PublishForm";
import EvidenceForm from "./EvidenceForm";

export const dynamic = "force-dynamic";
const CAMPAIGN: Record<string, string> = { draft: "Borrador", active: "Activa", completed: "Completada" };

const NEXT: Record<string, string> = {
  waiting: "Cuando lleguen las donaciones podrás subir la evidencia de este hito.",
  review: "La fundación está revisando tu evidencia. No tienes que hacer nada más por ahora.",
  approved: "Evidencia aprobada. La fundación liberará el pago a tu organización.",
  rejected: "La fundación pidió correcciones. Revisa tu evidencia y vuelve a enviarla.",
};

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const org = await getDemoOrg();
  const c = await db.campaign.findFirst({
    where: { id, organizationId: org.id },
    include: { milestones: { orderBy: { order: "asc" } }, donations: { select: { amountCop: true } } },
  });
  if (!c) notFound();
  const chain = await readChain(c.escrowContractId);
  const money = moneyCop(c.milestones, chain, c.donations.reduce((a, d) => a + d.amountCop, 0));
  const states = c.milestones.map((m) => ({ m, ...stepState(c, c.milestones, m, chain) }));
  const currentId = states.find((x) => x.state !== "paid")?.m.id;
  const items: StepItem[] = states.map(({ m, state, hint }) => {
    const current = m.id === currentId;
    const can = canSubmitEvidence(c, c.milestones, m.id, chain).ok;
    return {
      id: m.id, order: m.order, title: m.title, description: m.description, amountCop: m.amountCop, state, current, reason: m.rejectionReason,
      hint: hint ?? (current ? NEXT[state] : undefined),
      body: can && c.status === "active" ? <EvidenceForm campaignId={c.id} milestoneId={m.id} corrected={m.status === "rejected"} /> : undefined,
      proof: m.evidenceHash || m.approveTxHash || m.releaseTxHash ? {
        sha256: m.evidenceHash,
        links: [
          ...(m.evidenceHash ? [{ label: "Ver el archivo enviado", href: `/evidencia/${m.evidenceHash}` }] : []),
          ...(m.approveTxHash ? [{ label: "Comprobante de la aprobación", href: `${EXPLORER}/tx/${m.approveTxHash}` }] : []),
          ...(m.releaseTxHash ? [{ label: "Comprobante del pago", href: `${EXPLORER}/tx/${m.releaseTxHash}` }] : []),
        ],
      } : undefined,
    };
  });
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Link href="/organizacion/campanas" className="text-sm font-bold text-emerald-700 underline">Volver a mis campañas</Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-bold">{c.title}</h1>
          <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-sm font-bold text-emerald-800">{CAMPAIGN[c.status] ?? c.status}</span>
        </div>
        <p className="mt-1 text-suave">{c.description}</p>
      </div>
      {c.status === "draft" ? <PublishForm campaignId={c.id} /> : <MoneyBar raised={money.raised} released={money.released} goal={money.goal} />}
      {c.status !== "draft" && !chain && (
        <p role="status" className="rounded-xl border-2 border-mango bg-amber-50 p-3 text-sm">
          No pudimos consultar los fondos protegidos en este momento. Los montos mostrados pueden estar desactualizados; recarga la página en unos minutos.
        </p>
      )}
      <section aria-labelledby="pasos" className="space-y-3">
        <h2 id="pasos" className="text-2xl font-bold">Tus pasos para recibir el dinero ({formatCop(money.goal)})</h2>
        <MilestoneSteps items={items} />
      </section>
    </div>
  );
}
