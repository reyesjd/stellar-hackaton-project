import { notFound } from "next/navigation";
import { db } from "@/lib/courses";
import { formatCop } from "@/lib/trm";
import PrintButton from "./PrintButton";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ donationId: string }> }) {
  const { donationId } = await params;
  const d = await db.donation.findUnique({ where: { id: donationId }, include: { donor: true, campaign: { include: { organization: true } } } });
  if (!d) notFound();
  const rows: [string, string][] = [
    ["Fecha", d.createdAt.toLocaleDateString("es-CO", { dateStyle: "long" })],
    ["Donante", d.donor?.alias ?? "Fundación Reciclando Sonrisas"],
    ["Campaña", d.campaign.title],
    ["Organización", d.campaign.organization.name],
    ["Monto donado", formatCop(d.amountCop)],
  ];
  return (
    <div className="max-w-2xl space-y-4">
      <p className="text-suave print:hidden">Este es tu certificado de donación. Puedes imprimirlo o guardarlo como PDF.</p>
      <div className="space-y-4 rounded-2xl border-2 border-caribe bg-white p-8">
        <p className="text-suave">Certificado de donación N.º {d.id}</p>
        <h1 className="text-3xl font-bold">Fundación Reciclando Sonrisas</h1>
        <p>Certifica que se recibió la siguiente donación:</p>
        <dl className="space-y-2">
          {rows.map(([k, v]) => (
            <div key={k} className="flex flex-wrap gap-x-3"><dt className="w-40 shrink-0 font-bold">{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
        <p className="text-sm text-suave">Tus datos personales no se registran en la blockchain.</p>
        <details className="text-sm">
          <summary className="cursor-pointer font-bold text-emerald-700">Ver comprobante en la blockchain</summary>
          <dl className="mt-2 space-y-1 text-suave">
            <div>Monto en USDC (dólar digital): {d.amountUsdc}</div>
            <div>Tasa de cambio usada (TRM): {formatCop(d.trm)} por dólar</div>
            <div className="break-all">
              Transacción:{" "}
              {d.txHash ? <a href={`https://stellar.expert/explorer/testnet/tx/${d.txHash}`} target="_blank" rel="noreferrer" className="font-bold text-emerald-700 underline">{d.txHash}</a> : "no disponible"}
            </div>
          </dl>
        </details>
      </div>
      <PrintButton />
    </div>
  );
}
