import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/courses";

export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ pk?: string }> }) {
  const { pk } = await searchParams;
  if (pk?.trim()) redirect(`/verificar/${encodeURIComponent(pk.trim())}`);
  const orgs = await db.organization.findMany({ where: { sealTxHash: { not: null }, stellarPublicKey: { not: "" } }, orderBy: { name: "asc" } });
  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-3xl font-bold">Verificar un Sello Renova</h1>
      <form method="get" className="space-y-2">
        <label htmlFor="pk" className="block font-bold">Dirección pública de la organización</label>
        <input id="pk" name="pk" required placeholder="G…" className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2" />
        <button className="btn btn-primary">Verificar</button>
      </form>
      {orgs.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-xl font-bold">Organizaciones con sello</h2>
          <ul className="space-y-1">
            {orgs.map((o) => (
              <li key={o.id}><Link className="font-bold text-emerald-700 underline" href={`/verificar/${o.stellarPublicKey}`}>{o.name}</Link></li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
