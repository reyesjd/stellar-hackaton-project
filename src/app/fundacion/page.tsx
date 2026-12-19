import Link from "next/link";
import { db, getOrgCourseProgress } from "@/lib/courses";

export default async function Page() {
  const rows = await getOrgCourseProgress();
  const seals = new Map((await db.organization.findMany({ select: { id: true, sealTxHash: true } })).map((o) => [o.id, o.sealTxHash]));
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-emerald-800">Fundación</h1>
      <p className="flex gap-4 text-sm font-medium text-emerald-700">
        <Link href="/fundacion/sello" className="hover:underline">Gestionar sello</Link>
        <Link href="/fundacion/campanas" className="hover:underline">Revisar campañas</Link>
      </p>
      <table className="w-full rounded-xl border border-amber-100 bg-white text-left text-sm shadow-sm">
        <thead className="text-stone-500">
          <tr>
            <th className="p-3">Organización</th>
            <th className="p-3">Cursos aprobados</th>
            <th className="p-3">Último aprobado</th>
            <th className="p-3">Sello</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-t border-amber-100">
              <td className="p-3 font-medium text-stone-800">{r.name}</td>
              <td className="p-3">{r.passed}/{r.total}</td>
              <td className="p-3">{r.lastPassedAt?.toLocaleDateString("es-CO") ?? "—"}</td>
              <td className="p-3">
                {r.sealGrantedAt ? (
                  seals.get(r.id) ? <a className="underline" href={`https://stellar.expert/explorer/testnet/tx/${seals.get(r.id)}`} target="_blank" rel="noreferrer">Otorgado</a> : "Otorgado"
                ) : r.passed === r.total ? (
                  <Link className="underline" href="/fundacion/sello">Otorgar sello</Link>
                ) : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
