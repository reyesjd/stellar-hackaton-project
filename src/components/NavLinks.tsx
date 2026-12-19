"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavLinks({ links }: { links: { href: string; label: string }[] }) {
  const path = usePathname();
  return (
    <nav aria-label="Principal" className="flex flex-wrap gap-x-6 gap-y-1 text-sm font-semibold uppercase tracking-wide text-tinta">
      {links.map(({ href, label }) => {
        const active = href === "/" ? path === "/" : path === href || path.startsWith(href + "/");
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined} className={active ? "underline decoration-2 underline-offset-8" : "hover:underline decoration-2 underline-offset-8"}>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
