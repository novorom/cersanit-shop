import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { assess, audit } from "./audit-supplier-catalog.mjs";

const opt = { sourceItemCode: "УТ-00001", article: "N1\\GR", type: "Ступень", size: "30 х 60", brand: "Kerama Marazzi" };
const supplier = { ...opt, code: opt.sourceItemCode, size: "300x600 мм", dataAsOf: "2026-12-08T12:00:00Z" };
const row = { id: "fixture", flow: "LIN", reference: "https://lincer.ru/catalog/a/", opt, supplier };
const now = "2026-12-08T15:00:00Z";
const cases = [
  [row, "exact"],
  [{ ...row, flow: "ILT", reference: "https://iltima.ru/", optPath: "/stroy" }, "exact"],
  [{ ...row, flow: "ILT" }, "conflict"],
  [{ ...row, optPath: "/stroy/example" }, "conflict"],
  [{ ...row, supplier: { ...supplier, dataAsOf: null } }, "missing"],
  [{ ...row, supplier: { ...supplier, dataAsOf: "2026-12-07T12:00:00Z" } }, "stale"],
  [{ ...row, supplier: { ...supplier, article: "N1\\GR\\AN" } }, "conflict"],
  [{ ...row, supplier: { ...supplier, size: "29.7x59.8" } }, "conflict"],
  [{ ...row, opt: { ...opt, sourceItemCode: null } }, "missing"],
  [{ ...row, variantReviewRequired: true }, "conflict"],
  [{ ...row, supplier: { ...supplier, dataAsOf: "2026-12-08T18:00:00Z" } }, "missing"],
];
for (const [fixture, status] of cases) {
  const assessment = assess(fixture, { now });
  assert.equal(assessment.status, status);
  assert.equal(assessment.publicationAllowed, false);
}
const snapshot = JSON.parse(readFileSync(new URL("../data/audit/lincer-evidence-2026-12-08.json", import.meta.url), "utf8"));
const result = audit(snapshot);
assert.equal(result.results.length, 30);
assert.deepEqual(result.groups.LIN, { exact: 0, conflict: 20, stale: 0, missing: 10 });
assert.deepEqual(result.groups.ILT, { exact: 0, conflict: 0, stale: 0, missing: 0 });
assert.ok(result.results.every((r) => r.publicationAllowed === false));
console.log("11 cases and 30 evidence rows passed. Nothing published.");
