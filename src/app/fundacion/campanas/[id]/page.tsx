import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/courses";
import { readChain, EXPLORER } from "@/app/campanas/onchain";
import { moneyCop, stepState } from "@/lib/milestones";
import MilestoneSteps, { type StepItem } from "@/components/MilestoneSteps";
import MoneyBar from "@/components/MoneyBar";
import ReviewButtons from "./ReviewButtons";

export const dynamic = "force-dynamic";

const NEXT: Record<string, string> = {
  blocked: "Se habilita cuando se libere el hito anterior.",
  waiting: "Esperando que la organización suba la evidencia (o que lleguen más donaciones).",
  ready: "Esperando que la organización suba la evidencia.",
  rejected: "Rechazado. Esperando que la organización corrija y reenvíe.",
  approved: "Evidencia aprobada. Falta liberar el pago a la organización.",
};

function Evidence({ hash, path, note }: { hash: string; path: string | null; note: string | null }) {
  const isPdf = path?.toLowerCase().endsWith(".pdf");
  const href = `/evidencia/${hash}`;
  return (
    <div className="space-y-3">
      {isPdf ? (
        <a href={href} target="_blank" rel="noreferrer" className="btn btn-secondary !border-caribe !text-emerald-700">Abrir el PDF de evidencia</a>
      ) : (
        <a href={href} target="_blank" rel="noreferrer" aria-label="Abrir la imagen de evidencia en tamaño completo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={href} alt="Evidencia enviada por la organización" className="max-h-80 w-full rounded-xl border-2 border-stone-300 bg-white object-contain" />
        </a>
      )}
      <p className="text-suave">{note ? <>Nota de la organización: {note}</> : "La organización no agregó una nota."}</p>
    </div>
  );
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await db.campaign.findUnique({
    where: { id },
    include: { organization: true, milestones: { orderBy: { order: "asc" } }, donations: { select: { amountCop: true } } },
  });
  if (!c) notFound();
  const chain = await readChain(c.escrowContractId);
  const money = moneyCop(c.milestones, chain, c.donations.reduce((a, d) => a + d.amountCop, 0));
  const states = c.milestones.map((m) => ({ m, ...stepState(c, c.milestones, m, chain) }));
  // Lo urgente para la fundación: primero un hito por revisar o liberar; si no, el primero sin pagar.
  const currentId = (states.find((x) => x.state === "review" || x.state === "approved") ?? states.find((x) => x.state !== "paid"))?.m.id;
  const items: StepItem[] = states.map(({ m, state }) => ({
    id: m.id, order: m.order, title: m.title, description: m.description, amountCop: m.amountCop, state, current: m.id === currentId, reason: m.rejectionReason,
    hint: NEXT[state] ?? (state === "review" ? "Revisa la evidencia y decide." : undefined),
    body: m.status === "submitted" || m.status === "approved" ? (
      <div className="space-y-4">
        {m.evidenceHash && <Evidence hash={m.evidenceHash} path={m.evidencePath} note={m.evidenceNote} />}
        <ReviewButtons milestoneId={m.id} status={m.status} />
      </div>
    ) : undefined,
    proof: m.evidenceHash || m.approveTxHash || m.releaseTxHash ? {
      sha256: m.evidenceHash,
      links: [
        ...(m.approveTxHash ? [{ label: "Comprobante de la aprobación", href: `${EXPLORER}/tx/${m.approveTxHash}` }] : []),
        ...(m.releaseTxHash ? [{ label: "Comprobante del pago", href: `${EXPLORER}/tx/${m.releaseTxHash}` }] : []),
      ],
    } : undefined,
  }));
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Link href="/fundacion/campanas" className="text-sm font-bold text-emerald-700 underline">Volver a campañas</Link>
        <h1 className="mt-2 text-3xl font-bold">{c.title}</h1>
        <p className="text-suave">{c.organization.name}</p>
      </div>
      <MoneyBar raised={money.raised} released={money.released} goal={money.goal} />
      {!chain && (
        <p role="status" className="rounded-xl border-2 border-mango bg-amber-50 p-3 text-sm">
          No pudimos consultar los fondos protegidos en este momento. Recarga la página en unos minutos.
        </p>
      )}
      <section aria-labelledby="pasos" className="space-y-3">
        <h2 id="pasos" className="text-2xl font-bold">Hitos de pago</h2>
        <MilestoneSteps items={items} />
      </section>
    </div>
  );
}
