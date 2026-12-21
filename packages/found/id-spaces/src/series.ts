// Citations of a policy series' items and of standard designations, read from the profiles' `standard_sources`.
import type { Jurisdiction, SeriesCitation, SeriesReading, SeriesUndetermined } from "../contract.ts";
import { compile, field, isObj, normalOf, type Obj, objs, str } from "./view.ts";

type Family = { readonly key: string; readonly series: string };
const famKey = (f: Family): string => `${f.key}\u0000${f.series}`;

// The facts of a family the combiner withholds the whole family over, reported at `standard_sources[<key>/<series>]`.
// A source's level or sector is reported at the same place by its source and issuer, and withholds no family.
const FAMILY_FACT = /^standard_sources\[([^\]/]+)\/([^\]/]+)\]\.(?:series\.label|cite|normal)$/;

/** The view's numbered families: readable ones with their compiled pattern, those withheld, those unreadable. */
function familiesOf(j: Jurisdiction) {
  const withheld = new Map<string, Family>();
  for (const c of j.conflicts) {
    const m = FAMILY_FACT.exec(c.at);
    if (m?.[1] && m[2]) withheld.set(famKey({ key: m[1], series: m[2] }), { key: m[1], series: m[2] });
  }
  const unreadable: { key: string | null; series: string | null }[] = [];
  const byFamily = new Map<string, Obj[]>();
  for (const s of objs(field(j.view, "standard_sources"))) {
    const sr = field(s, "series");
    if (!isObj(sr)) continue;
    const key = str(field(s, "key"));
    const series = str(field(sr, "key"));
    if (!key || !series) {
      unreadable.push({ key: key || null, series: series || null });
      continue;
    }
    const k = famKey({ key, series });
    byFamily.set(k, [...(byFamily.get(k) ?? []), s]);
  }
  // Entries of one family that differ in what reads a citation are the view disagreeing with itself: withheld.
  const reads = (s: Obj) =>
    JSON.stringify([
      field(field(s, "series") as Obj, "label") ?? null,
      field(s, "cite") ?? null,
      field(s, "normal") ?? null,
    ]);
  const readable: { entry: Obj; re: RegExp }[] = [];
  for (const [k, list] of byFamily) {
    const [s] = list;
    if (!s || withheld.has(k)) continue;
    const family = {
      key: str(field(s, "key")) as string,
      series: str(field(field(s, "series") as Obj, "key")) as string,
    };
    if (new Set(list.map(reads)).size > 1 || field(s, "cite") === undefined) {
      withheld.set(k, family);
      continue;
    }
    const re = compile(field(s, "cite"), "all");
    if (re) readable.push({ entry: s, re });
    else unreadable.push(family);
  }
  return {
    readable,
    withheld: [...withheld.values()],
    unreadable,
    held: byFamily.size + withheld.size + unreadable.length,
  };
}

/** One match read as its entry says: the number, portion and edition as written, and the normal form. */
function readMatch(s: Obj, m: RegExpExecArray): SeriesCitation | null {
  const number = m.groups?.["number"];
  if (!number) return null;
  const normal = field(s, "normal") === undefined ? number : normalOf(field(s, "normal"), m);
  if (normal === null) return null;
  const sr = field(s, "series") as Obj;
  const profile = str(field(s, "profile"));
  const portion = m.groups?.["portion"];
  const edition = m.groups?.["edition"];
  return {
    key: str(field(s, "key")) as string,
    series: str(field(sr, "key")) as string,
    label: str(field(sr, "label")),
    kind: field(s, "kind") ?? null,
    issuer: field(s, "issuer") ?? null,
    number,
    normal,
    ...(portion ? { portion } : {}),
    // An edition is read only from a standard's designation as written, and never supplied.
    ...(field(s, "kind") === "standard" && edition ? { edition } : {}),
    start: m.index,
    end: m.index + m[0].length,
    basis: field(s, "basis") ?? null,
    // The combiner tags each entry of its view only with the id of the profile that gave it (a profile it has
    // already checked), so a string tag here is a profile id; anything else reads as none.
    // canon:z4kz1j — Product packages are written in strict TypeScript
    profile: profile as SeriesCitation["profile"],
  };
}

// canon:jpe774 — No place is named in the product's behavior or wording; ranks, series, issuers and citation forms are profile data
export function recognizeSeries(j: Jurisdiction, text: string): SeriesReading {
  const { readable, withheld, unreadable, held } = familiesOf(j);
  const none = { ambiguous: [], withheld, unreadable };
  if (!held) return { citations: [], undetermined: { why: ["no_series_held"], ...none } };
  const found: SeriesCitation[] = [];
  for (const { entry, re } of readable)
    for (let m = re.exec(text); m; m = re.exec(text)) {
      if (m[0].length === 0) {
        re.lastIndex++;
        continue;
      }
      const r = readMatch(entry, m);
      if (r) found.push(r);
      else {
        // A match whose number or normal form cannot be read is named among the unreadable, never dropped unsaid.
        const key = str(field(entry, "key"));
        const series = str(field(field(entry, "series") as Obj, "key"));
        if (!unreadable.some((u) => u.key === key && u.series === series)) unreadable.push({ key, series });
      }
    }
  found.sort((a, b) => a.start - b.start || b.end - a.end);
  const runs: { start: number; end: number; items: SeriesCitation[] }[] = [];
  for (const f of found) {
    const run = runs[runs.length - 1];
    if (run && f.start < run.end) {
      run.items.push(f);
      run.end = Math.max(run.end, f.end);
    } else runs.push({ start: f.start, end: f.end, items: [f] });
  }
  const citations: SeriesCitation[] = [];
  const ambiguous: { start: number; end: number; readings: SeriesCitation[] }[] = [];
  for (const run of runs) {
    const readings = new Map<string, SeriesCitation>();
    for (const f of run.items) {
      const k = JSON.stringify([f.key, f.series, f.normal]);
      if (!readings.has(k)) readings.set(k, f);
    }
    // One family and number, however many entries or spellings read it, is one citation: the widest reading.
    if (readings.size === 1)
      citations.push(run.items.reduce((best, f) => (f.end - f.start > best.end - best.start ? f : best)));
    else ambiguous.push({ start: run.start, end: run.end, readings: [...readings.values()] });
  }
  const why: SeriesUndetermined[] = [];
  if (ambiguous.length) why.push("ambiguous");
  if (withheld.length) why.push("family_withheld");
  if (unreadable.length) why.push("series_unreadable");
  if (!why.length) return { citations };
  return { citations, undetermined: { why, ambiguous, withheld, unreadable } };
}
