// Prueba real contra testnet. Uso: npx tsx scripts/test-seal.ts
import assert from "node:assert";
import Module from "node:module";
process.loadEnvFile(".env.local");
// "server-only" lanza fuera de Next; se neutraliza solo para este script.
const m = Module as unknown as { _load: (r: string, ...a: unknown[]) => unknown };
const orig = m._load;
m._load = (r, ...a) => (r === "server-only" ? {} : orig.call(m, r, ...a));

async function main() {
  const { grantSeal, revokeSeal, hasSeal } = await import("../src/lib/seal");
  const pk = process.env.ORG_PUBLIC_KEY!;
  if (await hasSeal(pk)) console.log("previo, revocado:", await revokeSeal(pk));
  console.log("grant 1:", await grantSeal(pk));
  assert(await hasSeal(pk), "hasSeal debe ser true");
  console.log("revoke 1:", await revokeSeal(pk));
  assert(!(await hasSeal(pk)), "hasSeal debe ser false");
  console.log("grant 2:", await grantSeal(pk));
  assert(await hasSeal(pk));
  assert((await grantSeal(pk)) === null, "no debe reenviar");
  console.log("revoke 2:", await revokeSeal(pk));
  assert(!(await hasSeal(pk)));
  console.log("OK");
}
main().catch((e) => {
  console.error(e?.response?.data?.extras?.result_codes ?? e.message);
  process.exit(1);
});
