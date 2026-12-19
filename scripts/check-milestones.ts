import assert from "node:assert/strict";
import { canSubmitEvidence, stepState, type ChainState, type MsInput } from "../src/lib/milestones";

const S = (n: number) => BigInt(n) * BigInt(10_000_000);
const ms = (...st: string[]): MsInput[] => st.map((status, i) => ({ id: `m${i + 1}`, order: i + 1, status, amountCop: 100_000 }));
const chain = (funded: number, released = 0): ChainState => ({ funded: S(funded), released: S(released), milestones: [{ amount: S(25) }, { amount: S(25) }] });
const active = { status: "active" };

// sin fondos
let r = canSubmitEvidence(active, ms("pending", "pending"), "m1", chain(0));
assert.ok(!r.ok && r.code === "funds" && /Faltan \$\s?100\.000/.test(r.message), JSON.stringify(r));
// fondos parciales
r = canSubmitEvidence(active, ms("pending", "pending"), "m1", chain(10));
assert.ok(!r.ok && r.code === "funds" && /Faltan \$\s?60\.000.*disponible: \$\s?40\.000 de \$\s?100\.000/.test(r.message), JSON.stringify(r));
// hito anterior sin liberar (aunque haya fondos)
r = canSubmitEvidence(active, ms("approved", "pending"), "m2", chain(50));
assert.ok(!r.ok && r.code === "blocked" && /hito anterior/.test(r.message));
// el saldo ya liberado no cuenta: 25 financiados, 25 liberados -> hito 2 sin fondos
r = canSubmitEvidence(active, ms("released", "pending"), "m2", chain(25, 25));
assert.ok(!r.ok && r.code === "funds");
// rechazado reenviable
assert.deepEqual(canSubmitEvidence(active, ms("rejected", "pending"), "m1", chain(25)), { ok: true });
// OK
assert.deepEqual(canSubmitEvidence(active, ms("pending", "pending"), "m1", chain(25)), { ok: true });
assert.deepEqual(canSubmitEvidence(active, ms("released", "pending"), "m2", chain(50, 25)), { ok: true });
// on-chain no disponible, campaña no activa, hito en revisión
r = canSubmitEvidence(active, ms("pending"), "m1", null);
assert.ok(!r.ok && r.code === "chain");
assert.ok(!canSubmitEvidence({ status: "draft" }, ms("pending"), "m1", chain(50)).ok);
assert.ok(!canSubmitEvidence(active, ms("submitted"), "m1", chain(50)).ok);
// estados visibles
assert.equal(stepState(active, ms("pending", "pending"), ms("pending", "pending")[0], chain(0)).state, "waiting");
assert.equal(stepState(active, ms("pending", "pending"), ms("pending", "pending")[1], chain(50)).state, "blocked");
assert.equal(stepState(active, ms("rejected"), ms("rejected")[0], chain(25)).state, "rejected");
console.log("OK");
