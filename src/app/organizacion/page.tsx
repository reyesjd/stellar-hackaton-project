import Link from "next/link";
import SealBadge from "@/components/SealBadge";
import { getDemoOrg, getOrgCourseProgress } from "@/lib/courses";

export default async function Page() {
  const org = await getDemoOrg();
  const p = (await getOrgCourseProgress()).find((o) => o.id === org.id)!;
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-emerald-800">{org.name}</h1>
      <section className="space-y-3 rounded-xl border border-amber-100 bg-white p-5 shadow-sm">
        <h2 className="font-semibold text-stone-800">Progreso de cursos</h2>
        <p className="text-sm text-stone-600">{p.passed}/{p.total} módulos aprobados</p>
        <progress className="h-2 w-full accent-emerald-600" value={p.passed} max={p.total} />
        {org.sealTxHash ? (
          <p className="text-sm text-emerald-700">
            Sello Renova otorgado:{" "}
            <Link href="/organizacion/campanas/nueva" className="underline">ya puedes crear campañas.</Link>
          </p>
        ) : p.passed === p.total ? (
          <p className="text-sm text-emerald-700">¡Completaste los módulos! La fundación revisará tu avance y te otorgará el Sello Renova.</p>
        ) : (
          <p className="text-sm text-amber-700">Completa los 3 módulos para obtener el Sello Renova.</p>
        )}
        <Link href="/organizacion/cursos" className="inline-block rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">
          Ir a los cursos
        </Link>
      </section>
      {org.sealTxHash && <SealBadge granted txHash={org.sealTxHash} publicKey={org.stellarPublicKey} />}
      <Link href="/organizacion/campanas" className="inline-block text-sm font-medium text-emerald-700 hover:underline">
        Mis campañas
      </Link>
    </div>
  );
}
