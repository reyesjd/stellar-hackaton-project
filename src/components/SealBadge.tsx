const EXPLORER = "https://stellar.expert/explorer/testnet";

export default function SealBadge({ granted, txHash, publicKey }: { granted: boolean; txHash?: string | null; publicKey: string }) {
  return (
    <div className={`rounded-2xl border-2 p-5 ${granted ? "border-reciclaje bg-white" : "border-stone-300 bg-white"}`}>
      <p className="font-display text-xl font-bold">{granted ? "\u2713 Tiene el Sello Renova" : "No tiene el Sello Renova"}</p>
      <p className="mt-1 text-suave">
        {granted
          ? "La fundación comprobó que esta organización completó la capacitación. Cualquiera puede verificarlo."
          : "Esta organización aún no completó la capacitación o su sello fue retirado."}
      </p>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-bold text-emerald-700">Ver comprobante en la blockchain</summary>
        <p className="mt-2 flex flex-wrap gap-4">
          {txHash && <a className="font-bold text-emerald-700 underline" href={`${EXPLORER}/tx/${txHash}`} target="_blank" rel="noreferrer">Comprobante del sello</a>}
          <a className="font-bold text-emerald-700 underline" href={`${EXPLORER}/account/${publicKey}`} target="_blank" rel="noreferrer">Cuenta de la organización</a>
        </p>
      </details>
    </div>
  );
}
