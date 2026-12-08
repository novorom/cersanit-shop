import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const FLOW = {
  LIN: { domain: "lincer.ru", scope: "catalog" },
  ILT: { domain: "iltima.ru", scope: "stroy" },
};

const clean = (value) => String(value ?? "").normalize("NFKC").trim().toUpperCase();
const code = (value) => clean(value).replace(/\s+/g, ""); // Preserve slash/backslash, hyphen, zero and all suffixes.
const kind = (value) => ({ "КЕРАМИЧЕСКАЯ ПЛИТКА": "ПЛИТКА", "ДЕКОР": "ВСТАВКА" }[clean(value)] ?? clean(value));
const brand = (value) => clean(value).replace(/\s*\([^()]+\)$/, "").trim();

function dimensions(value) {
  const m = clean(value).match(/^(\d+(?:[.,]\d+)?)\s*[XХ×*]\s*(\d+(?:[.,]\d+)?)(?:\s*(ММ|СМ))?$/u);
  if (!m) return "";
  const size = [m[1], m[2]].map((part) => Number(part.replace(",", ".")) * (m[3] === "ММ" ? 1 : 10));
  return size.every((n) => Number.isFinite(n) && n > 0) ? size.join("x") : "";
}

export function assess(row, { now, maxAgeHours = 24 } = {}) {
  const result = (status, reasons) => ({ id: row.id, flow: row.flow, status, reasons, publicationAllowed: false });
  const flow = Object.prototype.hasOwnProperty.call(FLOW, row.flow) ? FLOW[row.flow] : null;
  const sourceDomain = typeof row.reference === "string" ? row.reference.match(/^https:\/\/([^\s/?#]+)(?:\/|\?|#|$)/i)?.[1]?.toLowerCase() : null;
  const isStroy = /^\/stroy(?:\/|$)/i.test(row.optPath ?? "");
  if (!flow || sourceDomain !== flow.domain
      || (row.optPath && isStroy !== (flow.scope === "stroy"))) {
    return result("conflict", ["supplier-scope"]);
  }
  const s = row.supplier;
  if (!s || !code(s.code) || !code(s.article) || !kind(s.type) || !dimensions(s.size) || !brand(s.brand)) {
    return result("missing", ["source-identity-incomplete"]);
  }
  const o = row.opt ?? {};
  const conflicts = [];
  if (row.variantReviewRequired) conflicts.push("variant-review");
  if (clean(o.sourceItemCode) && code(o.sourceItemCode) !== code(s.code)) conflicts.push("source-code");
  if (code(o.article) && code(o.article) !== code(s.article)) conflicts.push("article");
  if (kind(o.type) && kind(o.type) !== kind(s.type)) conflicts.push("type");
  if (dimensions(o.size) && dimensions(o.size) !== dimensions(s.size)) conflicts.push("size");
  if (brand(o.brand) && brand(o.brand) !== brand(s.brand)) conflicts.push("brand");
  if (conflicts.length) return result("conflict", conflicts);
  if (!code(o.sourceItemCode) || !code(o.article) || !kind(o.type) || !dimensions(o.size) || !brand(o.brand)) {
    return result("missing", ["opt-identity-incomplete"]);
  }
  const instant = (v) => typeof v === "string" && /^\d{4}-\d\d-\d\dT\d\d:\d\d:/u.test(v) && /(?:Z|[+-]\d\d:\d\d)$/u.test(v) ? Date.parse(v) : NaN;
  const sourceTime = instant(s.dataAsOf);
  const nowTime = instant(now);
  if (!Number.isFinite(sourceTime) || !Number.isFinite(nowTime) || sourceTime > nowTime || !Number.isFinite(maxAgeHours) || maxAgeHours <= 0) {
    return result("missing", ["freshness-not-verified"]);
  }
  if (nowTime - sourceTime > maxAgeHours * 3600000) return result("stale", ["snapshot-too-old"]);
  return result("exact", ["identity-confirmed; dealer-price-and-stock-not-evaluated"]);
}

export function audit(snapshot) {
  const groups = { LIN: { exact: 0, conflict: 0, stale: 0, missing: 0 }, ILT: { exact: 0, conflict: 0, stale: 0, missing: 0 } };
  const options = { now: snapshot.evaluationTime, maxAgeHours: snapshot.maxAgeHours };
  const results = snapshot.rows.map((row) => assess(row, options));
  for (const r of results) if (Object.prototype.hasOwnProperty.call(groups, r.flow)) groups[r.flow][r.status]++;
  return { groups, publicationAllowed: false, results };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const input = process.argv[2] ?? new URL("../data/audit/lincer-evidence-2026-12-08.json", import.meta.url);
  console.log(JSON.stringify(audit(JSON.parse(readFileSync(input, "utf8"))), null, 2));
}
