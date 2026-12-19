"use client";

import { useRouter } from "next/navigation";

const ROLES = [
  { v: "organizacion", t: "Soy de una organización", d: "Quiero aprender, crear una campaña y recibir apoyo." },
  { v: "donante", t: "Quiero donar", d: "Quiero apoyar una campaña y ver cómo se usa mi aporte." },
  { v: "fundacion", t: "Soy de la fundación", d: "Entrego sellos y reviso la evidencia de cada hito." },
];

// Misma cookie de rol que UserMenu; aquí es el punto de entrada para quien llega por primera vez.
export default function RoleCards({ role }: { role: string }) {
  const router = useRouter();
  return (
    <ul className="grid gap-3 sm:grid-cols-3">
      {ROLES.map((r) => (
        <li key={r.v} className="flex flex-col gap-3 rounded-3xl border border-stone-300 bg-crema-claro p-6">
          <p className="text-suave">{r.d}</p>
          <button
            onClick={() => {
              document.cookie = `role=${r.v}; path=/; max-age=31536000; samesite=lax`;
              router.push(`/${r.v}`);
              router.refresh();
            }}
            className={`btn mt-auto ${r.v === role ? "btn-primary" : "btn-secondary"}`}
          >
            {r.t}
          </button>
        </li>
      ))}
    </ul>
  );
}
