import Link from "next/link";
import CopyButton from "@/components/CopyButton";
import SealBadge from "@/components/SealBadge";
import { getBalances } from "@/lib/account";
import { TOTAL_COURSES, db, getDemoOrg } from "@/lib/courses";
import { getRole } from "@/lib/role";
import { hasSeal } from "@/lib/seal";

export const dynamic = "force-dynamic";

const EXPLORER = "https://stellar.expert/explorer/testnet";
const short = (k: string) => `${k.slice(0, 6)}…${k.slice(-6)}`;
const fecha = (d: Date) => d.toLocaleDateString("es-CO", { dateStyle: "long" });
const link = "font-bold text-emerald-700 underline";
const card = "rounded-2xl border border-stone-200 bg-white p-5";

export default async function Page() {
  const role = await getRole();
  if (role === "visitante")
    return (
      <div className="max-w-2xl space-y-3">
        <h1 className="text-3xl font-bold">Mi cuenta</h1>
        <p className="text-suave">Estás viendo Renova como visitante. <Link className={link} href="/#quien">Elige un rol</Link> para ver tu cuenta.</p>
      </div>
    );
  const org = role === "organizacion" ? await getDemoOrg() : null;
  const donor = role === "donante" ? await db.donor.findFirst({ include: { donations: { include: { campaign: true }, orderBy: { createdAt: "desc" } } } }) : null;

  const pk =
    (role === "organizacion" ? org?.stellarPublicKey || process.env.ORG_PUBLIC_KEY : role === "donante" ? donor?.stellarPublicKey || process.env.DONOR_PUBLIC_KEY : process.env.FOUNDATION_PUBLIC_KEY) || "";
  const [balances, sealed, passed, granted] = await Promise.all([
    pk ? getBalances(pk) : null,
    org && pk ? hasSeal(pk) : false,
    org ? db.courseProgress.count({ where: { organizationId: org.id, passed: true } }) : 0,
    role === "fundacion" ? db.organization.count({ where: { sealTxHash: { not: null } } }) : 0,
  ]);

  const quien = { organizacion: `Organización: ${org?.name}`, donante: `Donante: ${donor?.alias ?? "Donante Demo"}`, fundacion: "Fundación Reciclando Sonrisas" }[role];

  return (
    <div className="max-w-2xl space-y-6">
      <header>
        <h1 className="text-3xl font-bold text-emerald-800">Mi cuenta</h1>
        <p className="mt-1 text-lg">{quien}</p>
      </header>

      <section className={card}>
        <h2 className="text-xl font-bold">Tu cuenta en Stellar</h2>
        <p className="text-suave">Es tu identidad en la blockchain. Puedes compartir esta dirección pública sin riesgo.</p>
        {pk ? (
          <p className="mt-3 flex flex-wrap items-center gap-3">
            <code className="rounded bg-stone-100 px-2 py-1 text-sm">{short(pk)}</code>
            <CopyButton text={pk} />
          </p>
        ) : (
          <p className="mt-3 text-sm text-amber-800">Esta cuenta aún no tiene dirección configurada.</p>
        )}
        {balances ? (
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
            <div><dt className="text-suave">XLM (comisiones)</dt><dd className="text-lg font-bold">{balances.xlm}</dd></div>
            <div><dt className="text-suave">USDC (dólares digitales)</dt><dd className="text-lg font-bold">{balances.usdc}</dd></div>
            {role === "organizacion" && <div><dt className="text-suave">RENOVA (sello)</dt><dd className="text-lg font-bold">{balances.renova ?? "0"}</dd></div>}
          </dl>
        ) : (
          pk && <p className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">No pudimos leer los saldos ahora mismo. Intenta de nuevo en un momento.</p>
        )}
        {pk && (
          <details className="mt-3 text-sm">
            <summary className="cursor-pointer font-bold text-emerald-700">Ver detalles técnicos</summary>
            <p className="mt-2"><a className={link} href={`${EXPLORER}/account/${pk}`} target="_blank" rel="noreferrer">Ver cuenta en el explorador</a></p>
          </details>
        )}
      </section>

      {org && (
        <section id="sello" className="space-y-3">
          <h2 className="text-xl font-bold">Tu Sello Renova</h2>
          <SealBadge granted={sealed} txHash={org.sealTxHash} publicKey={pk} />
          {org.sealGrantedAt && sealed && <p className="text-sm text-suave">Otorgado el {fecha(org.sealGrantedAt)}.</p>}
          {sealed && <Link className={link} href={`/verificar/${pk}`}>Ver página pública de verificación</Link>}
          <p className="text-sm">Cursos aprobados: <strong>{passed}/{TOTAL_COURSES}</strong>{passed < TOTAL_COURSES && <> · <Link className={link} href="/organizacion/cursos">Continuar cursos</Link></>}</p>
        </section>
      )}

      {donor && (
        <section id="donaciones" className={card}>
          <h2 id="verificacion" className="text-xl font-bold">Verificación</h2>
          <p className={donor.kycVerified ? "text-emerald-800" : "text-amber-800"}>
            {donor.kycVerified ? "La fundación ya verificó tu identidad (KYC). Puedes donar." : "La fundación aún debe verificarte antes de que puedas donar."}
          </p>
          <h2 className="mt-4 text-xl font-bold">Tus donaciones</h2>
          {donor.donations.length === 0 ? (
            <p className="text-suave">Aún no has donado.</p>
          ) : (
            <ul className="mt-2 space-y-2 text-sm">
              {donor.donations.map((d) => (
                <li key={d.id}>
                  {d.campaign.title}: {d.amountUsdc.replace(/\.?0+$/, "")} USDC · {fecha(d.createdAt)} · <Link className={link} href={`/certificado/${d.id}`}>Ver certificado</Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {role === "fundacion" && (
        <section className={card}>
          <h2 className="text-xl font-bold">Rol de esta cuenta</h2>
          <p>Emite el Sello Renova y aprueba los pagos de cada campaña.</p>
          <p className="mt-2">Sellos otorgados: <strong>{granted}</strong></p>
          <p className="mt-3 flex gap-4 text-sm">
            <Link className={link} href="/fundacion/sello">Gestionar sellos</Link>
            <Link className={link} href="/fundacion/campanas">Ver campañas</Link>
          </p>
        </section>
      )}
    </div>
  );
}
