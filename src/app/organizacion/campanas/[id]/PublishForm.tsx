"use client";

import { useActionState } from "react";
import { publishCampaign, type EvState } from "./actions";

export default function PublishForm({ campaignId }: { campaignId: string }) {
  const [s, action, pending] = useActionState(publishCampaign.bind(null, campaignId), null as EvState);
  return (
    <form action={action} className="space-y-3 rounded-2xl border-2 border-mango bg-amber-50 p-5" aria-busy={pending}>
      <p className="font-bold">Tu campaña está en borrador. Publícala para que los donantes puedan apoyarla.</p>
      <button disabled={pending} className="btn btn-primary">
        {pending ? <><span className="spinner" aria-hidden />Publicando…</> : "Publicar campaña"}
      </button>
      {pending && <p role="status" className="text-sm">Estamos protegiendo los fondos de tu campaña. Puede tardar hasta 10 segundos.</p>}
      {s?.error && <p role="alert" className="font-bold text-bugambilia">{s.error}</p>}
    </form>
  );
}
