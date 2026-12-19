import Link from "next/link";
import { getRole } from "@/lib/role";

const STEPS = [
  ["Fortalecimiento", "La organización completa cursos de marketing, formulación de proyectos y contabilidad."],
  ["Habilitación", "La fundación otorga el Sello Renova, una credencial verificable en la blockchain."],
  ["Campaña", "La organización crea su campaña con hitos de pago y un escrow que protege los fondos."],
  ["Donación protegida", "Los donantes aportan en pesos; los fondos quedan en el escrow, no en manos de nadie."],
  ["Evidencia y liberación", "Al aprobarse la evidencia de cada hito, se liberan los fondos y todo queda público."],
];

export default async function Home() {
  const role = await getRole();
  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <h1 className="text-4xl font-bold text-emerald-800">Donaciones que llegan a donde deben</h1>
        <p className="max-w-2xl text-lg text-stone-600">
          Renova fortalece a organizaciones comunitarias, las certifica y protege cada aporte con hitos
          verificables en Stellar.
        </p>
        <Link
          href={`/${role}`}
          className="inline-block rounded-lg bg-emerald-600 px-5 py-2.5 font-medium text-white hover:bg-emerald-700"
        >
          Empezar
        </Link>
      </section>
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {STEPS.map(([title, text], i) => (
          <li key={title} className="rounded-xl border border-amber-100 bg-white p-5 shadow-sm">
            <span className="text-sm font-semibold text-amber-600">Paso {i + 1}</span>
            <h2 className="mt-1 font-semibold text-stone-800">{title}</h2>
            <p className="mt-1 text-sm text-stone-600">{text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
