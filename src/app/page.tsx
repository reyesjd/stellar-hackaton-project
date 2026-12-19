import { getRole } from "@/lib/role";
import RoleCards from "./RoleCards";

const STEPS = [
  ["Aprender", "La organización hace tres cursos cortos: mercadeo, cómo formular un proyecto y contabilidad básica."],
  ["Recibir el Sello Renova", "La fundación revisa los cursos y entrega el sello: una constancia que cualquier persona puede verificar."],
  ["Crear la campaña", "La organización cuenta cuánto necesita y en qué lo va a gastar, dividido en pasos llamados hitos."],
  ["Recibir donaciones", "Los donantes aportan en pesos. El dinero queda en custodia: nadie puede usarlo todavía."],
  ["Mostrar evidencia y recibir el pago", "Al cumplir cada hito, la organización sube fotos o facturas. Si la fundación las aprueba, se libera el pago de ese hito y todo queda público."],
];

export default async function Home() {
  const role = await getRole();
  return (
    <div className="space-y-20">
      <section className="space-y-8">
        <p className="text-sm font-semibold text-suave">Reciclando Sonrisas | Programa Renova</p>
        <h1 className="display-xl max-w-5xl">
          De aprender a <span className="highlight">recibir apoyo,</span> con cada peso a la vista
        </h1>
        <p className="max-w-2xl text-lg font-medium leading-relaxed text-suave md:text-xl">
          Renova acompaña a grupos comunitarios desde sus primeros cursos hasta recibir donaciones. El dinero queda protegido y solo se libera cuando la fundación aprueba la evidencia de cada paso. Así, todos pueden ver en qué se usó.
        </p>
      </section>
      <section aria-labelledby="quien" className="space-y-5">
        <h2 id="quien" className="text-3xl md:text-4xl">¿Cuál es tu papel? Empieza por aquí</h2>
        <RoleCards role={role} />
      </section>
      <section aria-labelledby="pasos" className="space-y-5">
        <h2 id="pasos" className="text-3xl md:text-4xl">Así funciona, en 5 pasos</h2>
        <ol className="max-w-3xl space-y-3">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="flex gap-4 rounded-3xl border border-stone-300 bg-crema-claro p-5">
              <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-caribe text-lg font-bold text-white">{i + 1}</span>
              <div>
                <h3 className="text-lg font-semibold tracking-normal">{title}</h3>
                <p className="text-suave">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
