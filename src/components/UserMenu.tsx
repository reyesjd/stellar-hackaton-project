"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type Role = "fundacion" | "organizacion" | "donante";
type Viewer = Role | "visitante";

const ROLE_LABEL: Record<Role, string> = { organizacion: "Organización comunitaria", fundacion: "Fundación", donante: "Donante" };
const DEMO_LABEL: Record<Viewer, string> = { organizacion: "Organización", fundacion: "Fundación", donante: "Donante", visitante: "Visitante" };

type Item = { href: string; label: string; disabled?: string };
const menu = (role: Role, orgId?: string, sealed?: boolean): Item[] =>
  ({
    organizacion: [
      { href: "/organizacion", label: "Mi panel" },
      { href: "/organizacion/campanas/nueva", label: "Crear campaña", disabled: sealed ? undefined : "Necesitas el Sello Renova" },
      { href: "/organizacion/evidencias", label: "Evidencias pendientes" },
      { href: "/cuenta#sello", label: "Mi Sello Renova" },
      { href: `/organizaciones/${orgId ?? ""}`, label: "Mi perfil público" },
      { href: "/cuenta", label: "Mi cuenta" },
    ],
    fundacion: [
      { href: "/fundacion", label: "Mi panel" },
      { href: "/fundacion/sello", label: "Entregar sellos" },
      { href: "/fundacion/donantes", label: "Verificar donantes" },
      // Aporte de la fundación: la página de aporte es /donante/campanas/[id]; se llega desde la lista de campañas.
      { href: "/fundacion/campanas", label: "Aportar a una campaña" },
      { href: "/fundacion/certificados", label: "Certificados emitidos" },
      { href: "/cuenta", label: "Mi cuenta" },
    ],
    donante: [
      { href: "/donante/donaciones", label: "Mis donaciones" },
      { href: "/cuenta#donaciones", label: "Mis certificados" },
      { href: "/cuenta#verificacion", label: "Mi verificación" },
      { href: "/cuenta", label: "Mi cuenta" },
    ],
  })[role];

const saveRole = (r: Viewer) => {
  document.cookie = r === "visitante" ? "role=; path=/; max-age=0; samesite=lax" : `role=${r}; path=/; max-age=31536000; samesite=lax`;
};
const initials = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
const short = (k: string) => (k ? `${k.slice(0, 6)}…${k.slice(-6)}` : "");

const item = "block rounded-md px-3 py-2 text-sm text-stone-800 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-700";
const sep = "my-1 border-t border-stone-200";

export default function UserMenu({ role, name, publicKey, orgId, sealed }: { role: Viewer; name: string; publicKey: string; orgId?: string; sealed?: boolean }) {
  const path = usePathname();
  // Abierto solo para la ruta en que se abrió: al navegar se cierra sin efecto.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === path;
  const setOpen = (v: boolean | ((o: boolean) => boolean)) => setOpenAt((cur) => ((typeof v === "function" ? v(cur === path) : v) ? path : null));
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btn.current?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const setRole = (r: Viewer) => {
    saveRole(r);
    setOpen(false);
    router.push(r === "visitante" ? "/" : `/${r}`);
    router.refresh();
  };

  const link = ({ href, label, disabled }: Item) =>
    disabled ? (
      <span key={label} role="menuitem" aria-disabled="true" className={`${item} cursor-not-allowed text-stone-500 hover:bg-transparent`}>
        {label}
        <span className="block text-xs">{disabled}</span>
      </span>
    ) : (
      <Link key={label} href={href} aria-current={path === href ? "page" : undefined} className={`${item} ${path === href ? "font-bold" : ""}`}>
        {label}
      </Link>
    );

  const visitor = role === "visitante";
  return (
    <div ref={root} className="relative">
      <button
        ref={btn}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`flex min-h-11 items-center gap-2 rounded-full bg-tinta py-1 pr-4 text-sm font-semibold text-crema-claro hover:bg-stone-700 ${visitor ? "pl-4" : "pl-1"}`}
      >
        {!visitor && <span aria-hidden className="flex h-8 w-8 items-center justify-center rounded-full bg-crema text-xs font-bold text-tinta">{initials(name)}</span>}
        <span className="max-w-[10rem] truncate">{visitor ? "Entrar" : name}</span>
        <svg aria-hidden width="12" height="12" viewBox="0 0 12 12" className={open ? "rotate-180" : ""}><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
      </button>
      {open && (
        <div role="menu" aria-label="Menú de usuario" className="absolute right-0 z-50 mt-2 w-[min(18rem,calc(100vw-2rem))] rounded-2xl border border-stone-300 bg-crema-claro p-2 shadow-lg">
          {!visitor && (
            <>
              <div className="flex items-center gap-3 px-3 py-2">
                <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-700 font-bold text-white">{initials(name)}</span>
                <div className="min-w-0">
                  <p className="truncate font-bold">{name}</p>
                  <p className="text-sm text-stone-600">{ROLE_LABEL[role]}</p>
                  {publicKey && <p className="text-xs text-stone-500">{short(publicKey)}</p>}
                </div>
              </div>
              <div className={sep} />
              {menu(role, orgId, sealed).map(link)}
              <div className={sep} />
            </>
          )}
          <div role="group" aria-label="Ver la demo como">
            <p className="px-3 py-1 text-xs font-bold text-stone-600">Ver la demo como</p>
            {(Object.keys(DEMO_LABEL) as Viewer[]).map((r) => (
              <button key={r} type="button" role="menuitemradio" aria-checked={r === role} onClick={() => setRole(r)} className={`${item} flex w-full items-center gap-2 text-left`}>
                <span aria-hidden className={`h-3 w-3 rounded-full border-2 border-emerald-700 ${r === role ? "bg-emerald-700" : ""}`} />
                {DEMO_LABEL[r]}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
