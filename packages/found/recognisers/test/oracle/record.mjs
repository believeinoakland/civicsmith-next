// Records `../fixtures/oracle.json`: the old module's answers over the corpus `../oracle.test.ts` reads, normalized as
// that test normalizes them, and prints where this package's answers differ. It reads the old repository, checked out
// at CIVICSMITH_COPY (default: beside this repository); run it with node, with `write` to record.
import fs from "node:fs";

const OLD = process.env.CIVICSMITH_COPY ?? "../../../../../civicsmith-copy";
const NEW = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const old = {
  ...(await import(`${OLD}/docprofile/registry.mjs`)),
};
const dt = await import(`${OLD}/doctypes/index.mjs`);
const fx = await import(`${NEW}/test/fixtures.ts`);
const nw = await import(`${NEW}/contract.ts`);

// old registry seam: register the doctypes once
for (const t of dt.DOCTYPES) old.registerDoctype(t);

const camel = (k) => k.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
const DROP = new Set(["signals", "label", "work", "considered", "windowObj"]);
export function norm(x) {
  if (Array.isArray(x)) return x.map(norm);
  if (x && typeof x === "object") {
    const out = {};
    for (const k of Object.keys(x).sort()) {
      const c = camel(k);
      if (DROP.has(c) || /why$/i.test(c)) continue;
      const v = x[k];
      if (typeof v === "function" || v === undefined) continue;
      out[c] = norm(v);
    }
    return out;
  }
  if (typeof x === "number" && Number.isNaN(x)) return "NaN";
  return x;
}

const NOW = "2026-03-20T12:00:00Z";
const cases = [];
for (const [k, d] of Object.entries(fx.FW18)) cases.push({ id: `fw18:${k}`, view: "held", supplied: d.text });
for (const [k, d] of Object.entries(fx.FW20)) cases.push({ id: `fw20:${k}`, view: "held", supplied: d.text });
const MADE = {
  agenda: fx.PA_AGENDA,
  minutes: fx.PA_MINUTES,
  report: fx.PA_REPORT,
  bylaw: fx.PA_BYLAW,
  directory: fx.PA_DIRECTORY,
  code: fx.PA_CODE,
  calendar: fx.calendarHtml([
    ["1", "Harbor Commission", "3/2/2026", null, "11"],
    ["2", "Select Board", "3/4/2026", null, "21", "22"],
    ["3", "Harbor Commission", "4/2/2026"],
  ]),
  calendar_cancelled: fx.calendarHtml([
    ["1", "Harbor Commission", "3/2/2026", "CANCELLED", "11"],
    ["2", "Select Board", "3/4/2026", null, "21", "22"],
  ]),
};
for (const v of ["pa", "lk", "empty"])
  for (const [k, t] of Object.entries(MADE))
    cases.push({ id: `made:${k}@${v}`, view: v, supplied: t, locator: "https://r.test/Calendar.aspx" });
cases.push({ id: "pe:policy@pe", view: "pe", supplied: fx.PE_POLICY });
for (const d of fx.POLICIES.documents) cases.push({ id: `policy:${d.id}`, view: "held", supplied: d.text });
for (const d of fx.FRESH.documents) cases.push({ id: `fresh:${d.id}`, view: "held", supplied: d.text });
// codifier: paragraphs shape
const cod = await import(`${OLD}/doctypes/test/codifier.mjs`);
let ci = 0;
for (const { doc } of cod.servedDocuments())
  cases.push({ id: `codifier:${ci++}`, view: "held", supplied: cod.textOf(doc) });
const VIEWS = { held: fx.HELD, pa: fx.PA, lk: fx.LK, empty: fx.EMPTY, pe: fx.PE };

const oldOne = (c) => {
  const r = old.readText(c.supplied, { view: VIEWS[c.view], locator: c.locator, at: NOW });
  return {
    r,
    out: norm({
      determined: r.determined,
      stack: r.stack && {
        key: r.stack.handler.key,
        confidence: r.stack.confidence,
        kind: r.stack.kind ?? null,
        shell: !!r.stack.shell,
      },
      type: r.doctype && {
        key: r.doctype.type.key,
        confidence: r.doctype.confidence,
        also: r.doctype.also.map((a) => a.key),
      },
      parsed: r.parsed,
    }),
  };
};
const stacks = nw.stackRegistry();
const types = nw.contentRegistry();
nw.registerContentTypes(types);
const newOne = (c) => {
  const r = nw.readText(c.supplied, { view: VIEWS[c.view], locator: c.locator, at: NOW }, { stacks, types });
  return {
    r,
    out: norm({
      determined: r.determined,
      stack: r.determined
        ? {
            key: r.stack.handler.key,
            confidence: r.stack.confidence,
            kind: r.stack.kind ?? null,
            shell: !!r.stack.shell,
          }
        : undefined,
      type: r.determined
        ? {
            key: r.classification.type.key,
            confidence: r.classification.confidence,
            also: r.classification.also.map((a) => a.key),
          }
        : undefined,
      parsed: r.determined ? r.parsed : undefined,
    }),
  };
};
const oracle = { readings: {}, assessments: {} };
const readOld = {},
  readNew = {};
let diffs = 0;
const firstDiff = (a, b, path = "") => {
  if (JSON.stringify(a) === JSON.stringify(b)) return null;
  if (a && b && typeof a === "object" && typeof b === "object") {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const d = firstDiff(a[k], b[k], `${path}.${k}`);
      if (d) return d;
    }
  }
  return `${path}: old=${JSON.stringify(a)?.slice(0, 200)} new=${JSON.stringify(b)?.slice(0, 200)}`;
};
for (const c of cases) {
  const o = oldOne(c);
  const n = newOne(c);
  readOld[c.id] = o.r;
  readNew[c.id] = n.r;
  oracle.readings[c.id] = o.out;
  const d = firstDiff(o.out, JSON.parse(JSON.stringify(n.out)));
  if (d) {
    diffs++;
    if (diffs < 25) console.log("READ", c.id, d);
  }
}
// assessments over pairs of the same type and view (golden cases only)
const pairIds = cases
  .filter((c) => !c.id.startsWith("policy:") && !c.id.startsWith("fresh:") && !c.id.startsWith("codifier:"))
  .map((c) => c.id);
const byId = Object.fromEntries(cases.map((c) => [c.id, c]));
let ad = 0;
for (const a of pairIds)
  for (const b of pairIds) {
    const ra = readOld[a],
      rb = readOld[b];
    if (byId[a].view !== byId[b].view || !ra.doctype || !rb.doctype || ra.doctype.type.key !== rb.doctype.type.key)
      continue;
    const t = ra.doctype.type;
    const ctx = { view: VIEWS[byId[a].view], now: NOW };
    const om = t.assess(ra.parsed, rb.parsed, ctx);
    const oc = t.connections ? t.connections(ra.parsed, rb.parsed, { ...ctx, events: om.events }) : [];
    const out = norm({ assess: om, connections: oc });
    oracle.assessments[`${a}|${b}`] = out;
    const nt = readNew[a].classification.type;
    const nm = nt.assess(readNew[a].parsed, readNew[b].parsed, ctx);
    const nc = nt.connections
      ? nt.connections(readNew[a].parsed, readNew[b].parsed, { ...ctx, events: nm.events })
      : [];
    const d = firstDiff(out, JSON.parse(JSON.stringify(norm({ assess: nm, connections: nc }))));
    if (d) {
      ad++;
      if (ad < 15) console.log("ASSESS", a, b, d);
    }
  }
console.log(
  "cases",
  cases.length,
  "read diffs",
  diffs,
  "pairs",
  Object.keys(oracle.assessments).length,
  "assess diffs",
  ad,
);
if (process.argv[2] === "write") fs.writeFileSync(`${NEW}/test/fixtures/oracle.json`, JSON.stringify(oracle));
