import SealBadge from "@/components/SealBadge";
import { db as prisma } from "@/lib/courses";
import { otorgarSello, revocarSello } from "./actions";
import SubmitButton from "./SubmitButton";

export const dynamic = "force-dynamic";

export default async function Sello() {
  const total = await prisma.course.count();
  const orgs = await prisma.organization.findMany({
    include: { progress: { where: { passed: true } } },
    orderBy: { createdAt: "asc" },
  });
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Sello Renova</h1>
        <p className="mt-1 text-suave">El sello certifica que una organización completó la capacitación. Solo puedes entregarlo cuando aprobó todos los cursos. Se registra en la blockchain y puede tardar unos segundos.</p>
      </div>
      {orgs.length === 0 && <p className="rounded-2xl border-2 border-mango bg-amber-50 p-4 font-bold">Aún no hay organizaciones registradas.</p>}
      {orgs.map((o) => {
        const n = o.progress.length;
        const granted = !!o.sealTxHash;
        const ready = n >= total && !granted && !!o.stellarPublicKey;
        return (
          <section key={o.id} className={`space-y-3 rounded-2xl border-2 bg-white p-5 ${ready ? "border-mango" : "border-stone-300"}`}>
            <h2 className="text-2xl font-bold">{o.name}</h2>
            <p className="text-suave">{n} de {total} cursos aprobados</p>
            {granted && <SealBadge granted txHash={o.sealTxHash} publicKey={o.stellarPublicKey} />}
            {!granted && n < total && <p className="font-bold">Aún no puede recibir el sello: faltan {total - n} curso(s) por aprobar.</p>}
            {!granted && n >= total && !o.stellarPublicKey && <p className="font-bold">Aún no puede recibir el sello: la organización no tiene cuenta Stellar configurada.</p>}
            <div className="flex flex-wrap gap-3">
              {!granted && (
                <form action={otorgarSello.bind(null, o.id)}>
                  <SubmitButton label={`Entregar el sello a ${o.name}`} busy="Registrando el sello…" disabled={!ready} />
                </form>
              )}
              {granted && (
                <form action={revocarSello.bind(null, o.id)}>
                  <SubmitButton label={`Retirar el sello a ${o.name}`} busy="Retirando el sello…" danger />
                </form>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
