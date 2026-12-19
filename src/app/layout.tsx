import type { Metadata } from "next";
import Link from "next/link";
import RoleSelector from "@/components/RoleSelector";
import { getRole } from "@/lib/role";
import "./globals.css";

export const metadata: Metadata = {
  title: "Renova",
  description: "Capacitación, sello on-chain y donaciones protegidas para organizaciones comunitarias.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const role = await getRole();
  return (
    <html lang="es">
      <body className="min-h-screen font-sans antialiased">
        <header className="border-b border-emerald-100 bg-white">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
            <Link href="/" className="text-lg font-bold text-emerald-700">
              Renova
            </Link>
            <RoleSelector role={role} />
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-10">{children}</main>
        <footer className="mx-auto max-w-5xl px-4 pb-8 text-xs text-stone-500">
          Demo en Stellar testnet. Sin dinero real.
        </footer>
      </body>
    </html>
  );
}
