import { formatCop } from "@/lib/trm";

// Barra de dinero: liberado (verde) + protegido en custodia (índigo) sobre la meta.
export default function MoneyBar({ raised, released, goal }: { raised: number; released: number; goal: number }) {
  const pct = (n: number) => `${Math.min(100, goal > 0 ? (n / goal) * 100 : 0)}%`;
  const protectedCop = Math.max(0, raised - released);
  return (
    <section aria-label="Dinero de la campaña" className="rounded-3xl border border-stone-300 bg-crema-claro p-5">
      <div
        role="img"
        aria-label={`Recaudado ${formatCop(raised)} de una meta de ${formatCop(goal)}. Liberado a la organización: ${formatCop(released)}.`}
        className="flex h-4 overflow-hidden rounded-full bg-stone-200"
      >
        <div className="bg-reciclaje" style={{ width: pct(released) }} />
        <div className="bg-caribe" style={{ width: pct(protectedCop) }} />
      </div>
      <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
        <div><dt className="text-suave">Recaudado</dt><dd className="font-display text-xl font-bold">{formatCop(raised)}</dd></div>
        <div>
          <dt className="flex items-center gap-1.5 text-suave"><span className="h-2.5 w-2.5 rounded-full bg-reciclaje" />Liberado</dt>
          <dd className="font-display text-xl font-bold">{formatCop(released)}</dd>
        </div>
        <div><dt className="text-suave">Meta</dt><dd className="font-display text-xl font-bold">{formatCop(goal)}</dd></div>
      </dl>
      <p className="mt-2 flex items-center gap-1.5 text-sm text-suave">
        <span className="h-2.5 w-2.5 rounded-full bg-caribe" />
        {formatCop(protectedCop)} están protegidos en custodia hasta que se apruebe cada hito.
      </p>
    </section>
  );
}
