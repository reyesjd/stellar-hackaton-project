"use client";

import { useRouter } from "next/navigation";

const LABELS = { fundacion: "Fundación", organizacion: "Organización", donante: "Donante" };

export default function RoleSelector({ role }: { role: string }) {
  const router = useRouter();
  return (
    <label className="flex items-center gap-2 text-sm text-stone-600">
      Ver como
      <select
        value={role}
        onChange={(e) => {
          document.cookie = `role=${e.target.value}; path=/; max-age=31536000; samesite=lax`;
          router.push(`/${e.target.value}`);
          router.refresh();
        }}
        className="rounded-md border border-stone-300 bg-white px-2 py-1 text-stone-800"
      >
        {Object.entries(LABELS).map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}
