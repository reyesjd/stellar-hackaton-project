import { db } from "@/lib/courses";
import SubmitButton from "@/app/fundacion/sello/SubmitButton";
import { wrongRole } from "../organizaciones/WrongRole";
import { setVerificado } from "./actions";

export const dynamic = "force-dynamic";

export default async function Page() {
  const bad = await wrongRole("fundacion");
  if (bad) return bad;
  const donors = await db.donor.findMany({ include: { _count: { select: { donations: true } } }, orderBy: { alias: "asc" } });
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Verificar donantes</h1>
        <p className="mt-1 text-suave">
          Un donante solo puede donar si su identidad fue verificada. La verificación de identidad y la prevención del lavado de activos
          las hace la fundación fuera de la plataforma; aquí solo se registra el resultado. No se guarda ningún dato personal ni se envía a la blockchain.
        </p>
      </div>
      {donors.length === 0 && <p className="rounded-2xl border-2 border-mango bg-amber-50 p-4 font-bold">Aún no hay donantes registrados.</p>}
      <ul className="space-y-4">
        {donors.map((d) => (
          <li key={d.id} className={`space-y-2 rounded-2xl border-2 bg-white p-5 ${d.kycVerified ? "border-reciclaje" : "border-mango"}`}>
            <h2 className="text-2xl font-bold">{d.alias}</h2>
            <p className="font-bold">{d.kycVerified ? "\u2713 Identidad verificada" : "Verificación pendiente"}</p>
            <p className="text-suave">Donaciones: {d._count.donations}</p>
            <form action={setVerificado.bind(null, d.id, !d.kycVerified)}>
              <SubmitButton
                label={d.kycVerified ? "Quitar verificación" : "Marcar como verificado"}
                busy="Guardando…"
                danger={d.kycVerified}
              />
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
