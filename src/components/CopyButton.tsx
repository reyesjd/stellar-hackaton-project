"use client";

import { useState } from "react";

export default function CopyButton({ text }: { text: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      onClick={() => navigator.clipboard.writeText(text).then(() => { setOk(true); setTimeout(() => setOk(false), 2000); })}
      className="rounded-md border border-stone-300 px-2 py-1 text-xs font-bold text-emerald-700 hover:bg-emerald-50"
    >
      {ok ? "Copiada" : "Copiar"}
    </button>
  );
}
