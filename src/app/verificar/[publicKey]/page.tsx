import SealBadge from "@/components/SealBadge";
import { hasSeal } from "@/lib/seal";

export const dynamic = "force-dynamic";

export default async function Verificar({ params }: { params: Promise<{ publicKey: string }> }) {
  const { publicKey } = await params;
  const ok = /^G[A-Z2-7]{55}$/.test(publicKey) && (await hasSeal(publicKey));
  return (
    <div className="max-w-xl space-y-4">
      <h1 className="text-3xl font-bold">¿Esta organización tiene el Sello Renova?</h1>
      <p className="text-suave">Consultamos directamente la blockchain, sin pasar por la base de datos de Renova. Este es el resultado:</p>
      <SealBadge granted={ok} publicKey={publicKey} />
      <details className="text-sm">
        <summary className="cursor-pointer font-bold text-emerald-700">Ver la cuenta consultada</summary>
        <p className="mt-2 break-all text-suave">{publicKey}</p>
      </details>
    </div>
  );
}
