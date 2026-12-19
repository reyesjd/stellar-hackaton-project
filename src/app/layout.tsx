import type { Metadata } from "next";
import Link from "next/link";
import NavLinks from "@/components/NavLinks";
import UserMenu from "@/components/UserMenu";
import { db, getDemoOrg } from "@/lib/courses";
import { getRole } from "@/lib/role";
import { Montserrat } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({ subsets: ["latin"], variable: "--f-body", weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: "Renova",
  description: "Capacitación, sello on-chain y donaciones protegidas para organizaciones comunitarias.",
};

const NAV = {
  organizacion: [{ href: "/organizacion/cursos", label: "Mis cursos" }, { href: "/organizacion/campanas", label: "Mis campañas" }],
  fundacion: [
    { href: "/fundacion/organizaciones", label: "Organizaciones" },
    { href: "/fundacion/campanas", label: "Evidencias por revisar" },
    { href: "/organizaciones", label: "Campañas" },
  ],
  donante: [{ href: "/donante", label: "Campañas para apoyar" }, { href: "/organizaciones", label: "Explorar iniciativas" }],
  visitante: [{ href: "/organizaciones", label: "Explorar iniciativas" }, { href: "/verificar", label: "Verificar un sello" }],
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const role = await getRole();
  const org = role === "organizacion" ? await getDemoOrg() : null;
  const donor = role === "donante" ? await db.donor.findFirst() : null;
  const name = role === "visitante" ? "" : ({ organizacion: org?.name, donante: donor?.alias, fundacion: "Reciclando Sonrisas" }[role] ?? "Donante Demo");
  const publicKey =
    (role === "visitante" ? "" : role === "organizacion" ? org?.stellarPublicKey || process.env.ORG_PUBLIC_KEY : role === "donante" ? donor?.stellarPublicKey || process.env.DONOR_PUBLIC_KEY : process.env.FOUNDATION_PUBLIC_KEY) || "";
  return (
    <html lang="es" className={montserrat.variable}>
      <body className="min-h-screen font-sans antialiased">
        <header className="border-b border-stone-300">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
            <Link href="/" className="text-2xl font-bold tracking-tight text-tinta">
              Renova
            </Link>
            <NavLinks links={[{ href: "/", label: "Inicio" }, ...NAV[role]]} />
            <UserMenu role={role} name={name} publicKey={publicKey} orgId={org?.id} sealed={!!org?.sealTxHash} />
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-10">{children}</main>
        <footer className="mx-auto max-w-6xl px-4 pb-8 text-xs text-stone-500">
          Demo en Stellar testnet. Sin dinero real.
        </footer>
      </body>
    </html>
  );
}
