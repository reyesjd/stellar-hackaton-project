import Link from "next/link";
import MoneyBar from "@/components/MoneyBar";
import { readChain } from "@/app/campanas/onchain";
import { moneyCop } from "@/lib/milestones";

const STATUS: Record<string, string> = { draft: "Borrador", active: "Activa", completed: "Completada" };

type Props = {
  c: {
    id: string; title: string; status: string; escrowContractId: string | null;
    milestones: { id: string; order: number; status: string; amountCop: number }[];
    donations: { amountCop: number }[];
  };
  subtitle?: string;
  href: string;
  cta: string;
  primary?: boolean;
};

// Tarjeta de campaña con la barra de dinero. Usada en listados de organización, donante y perfil público.
export default async function CampaignCard({ c, subtitle, href, cta, primary }: Props) {
  const m = moneyCop(c.milestones, await readChain(c.escrowContractId), c.donations.reduce((a, d) => a + d.amountCop, 0));
  return (
    <li className="space-y-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h2 className="text-2xl font-bold">{c.title}</h2>
        <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-sm font-bold text-emerald-800">{STATUS[c.status] ?? c.status}</span>
      </div>
      {subtitle && <p className="font-bold text-emerald-700">{subtitle}</p>}
      <MoneyBar raised={m.raised} released={m.released} goal={m.goal} />
      <Link href={href} className={`btn ${primary ? "btn-primary" : "!border-caribe bg-white !text-emerald-700"}`}>{cta}</Link>
    </li>
  );
}
