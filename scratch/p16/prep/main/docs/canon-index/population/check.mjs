// Population check (PLAN.md, "Checking each step"): the index and the source documents map properly.
// node docs/canon-index/population/check.mjs <map.tsv>...   (canon reached as for any session command)
//
// A map file has a header row and these tab-separated columns:
//   source    the document, as in the canon's source rows (docs/specs/03-the-record.md, docs/PRODUCT-BRIEF.md)
//   section   the source's top-level section number ("4"), or for a spec its section heading ("How it works")
//             or rule number ("rule 12")
//   unit      the unit, as the worker names it
//   disp      entered | same-as | superseded | process | mechanism | reference | later-wave
//   keys      comma-separated canon keys (entered, same-as)
//   note      reason, for anything not entered; contradictions met and how they were settled
// Checks: every top-level section of each source (and, for a spec, every numbered rule) has a row; every
// row's disposition is known and has keys or a note as it needs; every key is current and has a source
// row pointing to the map's document; entered bodies hold no ruling id; "group" stays out of bodies;
// group sizes stay within the bounds.
import { readFileSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";

const CANON = new URL("../../../tools/canon/cli/canon.mjs", import.meta.url).pathname;
const ROOT = new URL("../../../", import.meta.url).pathname;
const canon = (...a) => JSON.parse(execFileSync("node", [CANON, ...a, "--json"], { stdio: ["ignore", "pipe", "ignore"] }).toString());
const DISPS = new Set(["entered", "same-as", "superseded", "process", "mechanism", "reference", "later-wave"]);
const RULING = /\b(DEC-\d+|K\d{3,}|D-\d+|REC-\d+|IC-\d+|AD-\d+|N\d{3,})\b|BOB #\d+/;
const problems = [];
const say = (m) => problems.push(m);

function units(doc) {
  // A source in the old repository is written "civicsmith-copy:<path>"; it is read from that repository's clone
  // (OLD_REPO, else the session's read-only clone beside this repository).
  const old = doc.match(/^civicsmith-copy:(.+)$/);
  // "<path>@<branch>" names the file on that branch of the old repository (fetched by name, as the handoff says);
  // a folder has no sections of its own, so only its rows' keys are checked.
  const OLD = process.env.OLD_REPO || new URL("../../../../neobobkrause/civicsmith-copy/", import.meta.url).pathname;
  const [path, branch] = old ? old[1].split("@") : [doc, null];
  const full = old ? OLD + path : ROOT + path;
  if (statSync(full, { throwIfNoEntry: false })?.isDirectory()) return { sections: [], rules: [] };
  const text = branch
    ? execFileSync("git", ["-C", OLD, "show", `origin/${branch}:${path}`], { maxBuffer: 1 << 28 }).toString()
    : readFileSync(full, "utf8");
  let sections = [...text.matchAll(/^## (\d+[a-z]?)\./gm)].map((m) => m[1]);
  let rules = [];
  if (doc.startsWith("docs/specs/")) {
    // A spec's sections are named; its record sections (Standing, Sources, Corrections, In the old code) are not units.
    const RECORD = /^(Standing|Sources|Corrections|In the old code)/;
    sections = [...text.matchAll(/^## (.+?)\s*$/gm)].map((m) => m[1]).filter((h) => !RECORD.test(h) && h !== "Rules");
    const body = (text.split(/^## Rules\s*$/m)[1] || "").split(/^## /m)[0];
    rules = [...body.matchAll(/^(\d+[a-z]?)\. /gm)].map((m) => "rule " + m[1]);
  }
  return { sections, rules };
}

const showCache = new Map();
const show = (k) => { if (!showCache.has(k)) showCache.set(k, canon("show", k)[0]); return showCache.get(k); };

// --partial: check the rows only, not that every unit of each source has one (a map that covers part of a
// source on purpose, such as the dimensions' shared block, mapped in wave 1, whose specs are mapped in wave 3).
const partial = process.argv.includes("--partial");
for (const file of process.argv.slice(2).filter((a) => a !== "--partial")) {
  const [head, ...rows] = readFileSync(file, "utf8").trim().split("\n").map((l) => l.split("\t"));
  const col = Object.fromEntries(head.map((h, i) => [h, i]));
  const byDoc = new Map();
  for (const [n, r] of rows.entries()) {
    const at = `${file}:${n + 2}`;
    const [doc, section, unit, disp, keys = "", note = ""] = ["source", "section", "unit", "disp", "keys", "note"].map((c) => (r[col[c]] || "").trim());
    if (!byDoc.has(doc)) byDoc.set(doc, new Set());
    byDoc.get(doc).add(section);
    if (!DISPS.has(disp)) { say(`${at}: unknown disposition "${disp}"`); continue; }
    const ks = keys ? keys.split(",").map((k) => k.trim()).filter(Boolean) : [];
    if ((disp === "entered" || disp === "same-as") && !ks.length) say(`${at}: ${disp} with no keys (${unit})`);
    if (disp !== "entered" && !note) say(`${at}: ${disp} with no reason (${unit})`);
    for (const k of ks) {
      let e;
      try { e = show(k); } catch { say(`${at}: no entry ${k}`); continue; }
      if (e.status !== "current") say(`${at}: ${k} is ${e.status}`);
      if (disp !== "entered") continue;
      const src = canon("sources", k);
      if (!src.some((s) => s.document === doc)) say(`${at}: ${k} "${e.title}" has no source row for ${doc}`);
      if (RULING.test(e.body) || RULING.test(e.title)) say(`${at}: ${k} "${e.title}" holds a ruling id`);
      if (/\bgroups?\b/i.test(e.body.replace(/`[^`]*`/g, ""))) say(`${at}: ${k} "${e.title}" says "group"`);
      if (e.children && e.children.length > 12) say(`${at}: ${k} "${e.title}" has ${e.children.length} children (bound: about 12)`);
      if (e.path && e.path.length > 5) say(`${at}: ${k} "${e.title}" is ${e.path.length} levels down (bound: 5)`);
    }
  }
  for (const [doc, seen] of partial ? [] : byDoc) {
    const u = units(doc);
    for (const s of u.sections) if (!seen.has(s)) say(`${file}: ${doc} section ${s} has no row`);
    for (const r of u.rules) if (!seen.has(r)) say(`${file}: ${doc} ${r} has no row`);
  }
}

console.log(problems.length ? problems.join("\n") : "map and canon agree");
process.exit(problems.length ? 1 : 0);
