// Prueba real contra testnet. Uso: npx tsx scripts/test-escrow.ts
import assert from "node:assert";
import { createHash } from "node:crypto";
import Module from "node:module";
process.loadEnvFile(".env.local");
const m = Module as unknown as { _load: (r: string, ...a: unknown[]) => unknown };
const orig = m._load;
m._load = (r, ...a) => (r === "server-only" ? {} : orig.call(m, r, ...a));

async function main() {
  const e = await import("../src/lib/escrow");
  const id = Math.floor(Date.now() / 1000);
  const hash = createHash("sha256").update("evidencia de prueba: factura de compra").digest("hex");
  console.log("campaña", id);
  console.log("create :", await e.createCampaignOnChain(id, process.env.ORG_PUBLIC_KEY!, ["1.0", "0.5", "0.5"]));
  console.log("fund   :", await e.fundCampaign(id, "donor", "2"));
  console.log("submit :", await e.submitEvidenceOnChain(id, 0, hash));
  console.log("approve:", await e.approveMilestone(id, 0));
  console.log("release:", await e.releaseMilestone(id, 0));
  const c = await e.getCampaignOnChain(id);
  console.log(c);
  assert.equal(c.funded, BigInt(20000000));
  assert.equal(c.released, BigInt(10000000));
  assert.equal(c.milestones[0].status, "Released");
  assert.equal(c.milestones[0].evidence, hash);
  assert.equal(c.milestones[1].status, "Pending");
  console.log("OK");
}
main().catch((x) => { console.error(x); process.exit(1); });
