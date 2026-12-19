// Deja la demo lista para grabar desde cero. Uso: npx tsx scripts/reset-demo.ts
// Revoca el sello on-chain (si existe) y limpia donaciones, hitos, campañas, progreso de cursos y uploads/.
// Las campañas ya creadas on-chain permanecen en el contrato (la UI genera ids nuevos).
import Module from "node:module";
import { readdirSync, rmSync } from "node:fs";
import path from "node:path";
process.loadEnvFile(".env.local");
// "server-only" lanza fuera de Next; se neutraliza solo para este script.
const m = Module as unknown as { _load: (r: string, ...a: unknown[]) => unknown };
const orig = m._load;
m._load = (r, ...a) => (r === "server-only" ? {} : orig.call(m, r, ...a));

async function main() {
  const { hasSeal, revokeSeal } = await import("../src/lib/seal");
  const { PrismaClient } = await import("@prisma/client");
  const db = new PrismaClient();

  for (const o of await db.organization.findMany()) {
    if (o.stellarPublicKey && (await hasSeal(o.stellarPublicKey))) console.log(`sello revocado (${o.name}):`, await revokeSeal(o.stellarPublicKey));
  }
  await db.donation.deleteMany();
  await db.milestone.deleteMany();
  await db.campaign.deleteMany();
  await db.courseProgress.deleteMany();
  await db.organization.updateMany({ data: { sealTxHash: null, sealGrantedAt: null } });
  try {
    for (const f of readdirSync("uploads")) rmSync(path.join("uploads", f), { recursive: true, force: true });
  } catch {
    /* uploads/ no existe */
  }
  console.log("Demo reiniciada.");
  await db.$disconnect();
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
