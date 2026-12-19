import Link from "next/link";
import { db } from "@/lib/courses";
import { formatCop } from "@/lib/trm";
import { wrongRole } from "../organizaciones/WrongRole";

export const dynamic = "force-dynamic";

export default async function Page() {
  const bad = await wrongRole("fundacion");
  if (bad) return bad;
  const ds = await db.donation.findMany({ include: { campaign: true, donor: true }, orderBy: { createdAt: "desc" } });
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Certificados emitidos</h1>
        <p className="mt-1 text-suave">Cada donación genera un certificado. Ábrelo para verlo o imprimirlo.</p>
      </div>
      {ds.length === 0 && <p className="rounded-2xl border-2 border-mango bg-amber-50 p-4 font-bold">Aún no hay donaciones, por eso no hay certificados.</p>}
      <ul className="space-y-3">
        {ds.map((d) => (
          <li key={d.id} className="space-y-1 rounded-2xl border-2 border-stone-300 bg-white p-5">
            <p className="text-sm text-suave">{d.createdAt.toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" })}</p>
            <h2 className="text-xl font-bold">{d.campaign.title}</h2>
            <p>{d.donor?.alias ?? "Fundación"} · <span className="font-bold">{formatCop(d.amountCop)}</span></p>
            <Link href={`/certificado/${d.id}`} className="btn !border-caribe bg-white !text-emerald-700">Ver certificado</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
