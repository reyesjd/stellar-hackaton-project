"use client";
import { useActionState, useState } from "react";
import { review, type ReviewState } from "./actions";

function Err({ s }: { s: ReviewState }) {
  return s ? <p role="alert" className="rounded-xl border-2 border-bugambilia bg-white p-3 font-bold text-bugambilia">{s.error}</p> : null;
}
const Wait = ({ children }: { children: string }) => <><span className="spinner" aria-hidden />{children}</>;

export default function ReviewButtons({ milestoneId, status }: { milestoneId: string; status: string }) {
  const [sa, approve, pa] = useActionState<ReviewState, FormData>(review.bind(null, "approve", milestoneId), null);
  const [sr, reject, pr] = useActionState<ReviewState, FormData>(review.bind(null, "reject", milestoneId), null);
  const [sl, release, pl] = useActionState<ReviewState, FormData>(review.bind(null, "release", milestoneId), null);
  const [asking, setAsking] = useState(false);
  const busy = pa || pr || pl;
  return (
    <div className="space-y-3" aria-busy={busy}>
      {status === "submitted" && (
        <div className="flex flex-wrap gap-3">
          <form action={approve}><button disabled={busy} className="btn btn-primary">{pa ? <Wait>Aprobando…</Wait> : "Aprobar evidencia"}</button></form>
          {!asking && <button type="button" disabled={busy} onClick={() => setAsking(true)} className="btn btn-secondary">Rechazar</button>}
        </div>
      )}
      {status === "submitted" && asking && (
        <form action={reject} className="space-y-3 rounded-2xl border-2 border-bugambilia bg-white p-4">
          <label className="block">
            <span className="font-bold">¿Qué debe corregir la organización?</span>
            <textarea name="reason" required minLength={10} maxLength={500} rows={3} disabled={pr}
              placeholder="Ej: La factura no es legible; sube una foto más clara. / El monto de la factura no coincide con el hito."
              className="mt-1 w-full rounded-xl border-2 border-stone-300 bg-white px-3 py-2" />
            <span className="text-sm text-suave">Entre 10 y 500 caracteres. La organización verá este mensaje.</span>
          </label>
          <div className="flex flex-wrap gap-3">
            <button disabled={busy} className="btn btn-secondary">{pr ? <Wait>Rechazando…</Wait> : "Confirmar rechazo"}</button>
            <button type="button" disabled={busy} onClick={() => setAsking(false)} className="underline">Cancelar</button>
          </div>
        </form>
      )}
      {status === "approved" && (
        <form action={release}><button disabled={busy} className="btn btn-primary">{pl ? <Wait>Liberando pago…</Wait> : "Liberar pago a la organización"}</button></form>
      )}
      {busy && <p role="status" className="text-sm text-suave">Registrando la operación. Puede tardar hasta 10 segundos; no cierres esta página.</p>}
      <Err s={sa} /><Err s={sr} /><Err s={sl} />
    </div>
  );
}
