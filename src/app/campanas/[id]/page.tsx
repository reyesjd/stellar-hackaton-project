import Link from "next/link";
import { notFound } from "next/navigation";
import MoneyBar from "@/components/MoneyBar";
import { db } from "@/lib/courses";
import { moneyCop } from "@/lib/milestones";
import { copToUsdc, formatCop, getTrm } from "@/lib/trm";
import { EXPLORER, readChain, usdc } from "../onchain";
import EvidenceVerifier from "./EvidenceVerifier";

export const dynamic = "force-dynamic";
const STATUS: Record<string, string> = {
  pending: "Pendiente", submitted: "En revisión", approved: "Aprobado, falta el pago", released: "Pagado", rejected: "Rechazado, la organización debe corregir",
};
const BADGE: Record<string, string> = {
  pending: "bg-stone-300 text-tinta", submitted: "bg-caribe text-white", approved: "bg-reciclaje text-white", released: "bg-reciclaje text-white", rejected: "bg-bugambilia text-white",
};

const tx = (h: string | null | undefined, label: string) =>
  h ? <a className="font-bold text-emerald-700 underline" href={`${EXPLORER}/tx/${h}`} target="_blank" rel="noreferrer">{label}</a> : null;

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await db.campaign.findUnique({
    where: { id },
    include: { organization: true, milestones: { orderBy: { order: "asc" } }, donations: { include: { donor: true }, orderBy: { createdAt: "desc" } } },
  });
  if (!c || c.status === "draft") notFound();
  const [chain, trm] = await Promise.all([readChain(c.escrowContractId), getTrm()]);
  const money = moneyCop(c.milestones, chain, c.donations.reduce((a, d) => a + d.amountCop, 0));
  const contractId = process.env.ESCROW_CONTRACT_ID;

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{c.title}</h1>
        <p className="font-bold"><Link href={`/organizaciones/${c.organization.id}`} className="text-emerald-700 underline">{c.organization.name}</Link></p>
        <p className="mt-2 text-suave">{c.description}</p>
      </div>

      <section aria-labelledby="dinero" className="space-y-3">
        <h2 id="dinero" className="text-2xl font-bold">¿A dónde fue el dinero?</h2>
        <MoneyBar raised={money.raised} released={money.released} goal={money.goal} />
        {!chain && (
          <p role="status" className="rounded-xl border-2 border-mango bg-amber-50 p-3 text-sm">
            No pudimos consultar los fondos protegidos en este momento; mostramos los registros de Renova. Recarga la página en unos minutos.
          </p>
        )}
        <details className="text-sm">
          <summary className="cursor-pointer font-bold text-emerald-700">Ver comprobante en la blockchain</summary>
          <div className="mt-2 space-y-1 text-suave">
            {chain ? (
              <>
                <p>Total recibido: {usdc(chain.funded)} USDC. Total liberado: {usdc(chain.released)} USDC. En custodia: {usdc(chain.funded - chain.released)} USDC.</p>
              </>
            ) : (
              <p>Recibido según registros: {formatCop(money.raised)} (unos {copToUsdc(money.raised, trm.valor)} USDC).</p>
            )}
            <p>Tasa de cambio (TRM): {formatCop(trm.valor)} por dólar ({trm.fuente}).</p>
            {contractId && <p><a className="font-bold text-emerald-700 underline" href={`${EXPLORER}/contract/${contractId}`} target="_blank" rel="noreferrer">Ver el contrato que custodia el dinero</a></p>}
          </div>
        </details>
      </section>

      <section aria-labelledby="hitos" className="space-y-3">
        <h2 id="hitos" className="text-2xl font-bold">En qué se usará y cómo va cada paso</h2>
        <ol className="space-y-3">
          {c.milestones.map((m) => {
            const oc = chain?.milestones[m.order - 1]; // order base 1 -> índice base 0
            const st = oc?.status.toLowerCase() ?? m.status;
            const hash = oc ? oc.evidence : m.evidenceHash;
            const diff = oc && st !== m.status;
            return (
              <li key={m.id} className="space-y-2 rounded-2xl border-2 border-stone-300 bg-white p-4">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <h3 className="text-lg font-bold">{m.order}. {m.title}</h3>
                  <span className={`rounded-full px-2.5 py-0.5 text-sm font-bold ${BADGE[st] ?? BADGE.pending}`}>{st === "released" ? "\u2713 " : ""}{STATUS[st] ?? st}</span>
                  <span className="ml-auto font-bold">{formatCop(m.amountCop)}</span>
                </div>
                <p className="text-suave">{m.description}</p>
                {m.evidenceHash && hash === m.evidenceHash && (
                  <a className="inline-block font-bold text-emerald-700 underline" href={`/evidencia/${hash}`} target="_blank" rel="noreferrer">Ver el archivo de evidencia</a>
                )}
                {(hash || m.approveTxHash || m.releaseTxHash || diff) && (
                  <details className="text-sm">
                    <summary className="cursor-pointer font-bold text-emerald-700">Ver comprobante en la blockchain</summary>
                    <div className="mt-2 space-y-1 text-suave">
                      {oc && <p>Monto registrado: {usdc(oc.amount)} USDC</p>}
                      {hash && <p className="break-all">Huella digital del archivo (sha256): <code>{hash}</code></p>}
                      {diff && <p>Aviso: el estado en la blockchain ({STATUS[st] ?? st}) difiere del de la base de datos ({STATUS[m.status] ?? m.status}). Se muestra el de la blockchain.</p>}
                      <p className="flex flex-wrap gap-4">{tx(m.approveTxHash, "Comprobante de la aprobación")}{tx(m.releaseTxHash, "Comprobante del pago")}</p>
                    </div>
                  </details>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="don" className="space-y-3">
        <h2 id="don" className="text-2xl font-bold">Quiénes han donado</h2>
        {c.donations.length === 0 && <p className="rounded-2xl border-2 border-mango bg-amber-50 p-4 font-bold">Aún no hay donaciones en esta campaña.</p>}
        <ul className="space-y-2">
          {c.donations.map((d) => (
            <li key={d.id} className="rounded-2xl border-2 border-stone-300 bg-white p-3">
              <p><span className="font-bold">{d.donorId ? d.donor?.alias || "Donante anónimo" : "Fundación"}</span> donó {formatCop(d.amountCop)}</p>
              {d.txHash && (
                <details className="text-sm">
                  <summary className="cursor-pointer font-bold text-emerald-700">Ver comprobante en la blockchain</summary>
                  <p className="mt-1 text-suave">
                    {d.amountUsdc.replace(/0+$/, "").replace(/\.$/, "")} USDC. {tx(d.txHash, "Comprobante de la donación")}
                  </p>
                </details>
              )}
            </li>
          ))}
        </ul>
      </section>

      <EvidenceVerifier
        milestones={c.milestones.flatMap((m) => {
          const h = chain?.milestones[m.order - 1]?.evidence ?? m.evidenceHash;
          return h ? [{ id: m.id, label: `${m.order}. ${m.title}`, hash: h }] : [];
        })}
      />
    </div>
  );
}
