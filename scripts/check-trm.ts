import assert from "node:assert/strict";
import { copToUsdc, formatCop, getTrm } from "../src/lib/trm";

assert.equal(copToUsdc(1_000_000, 4000), "250.0000000");
assert.equal(copToUsdc(1, 3), "0.3333333"); // redondeo hacia abajo
assert.equal(copToUsdc(0, 3445.69), "0.0000000");
assert.match(formatCop(1000000), /1\.000\.000/);

getTrm().then((t) => {
  assert.ok(t.valor > 0 && t.fuente);
  console.log("TRM", t, "1.000.000 COP =", copToUsdc(1_000_000, t.valor), "USDC");
  console.log("OK");
});
