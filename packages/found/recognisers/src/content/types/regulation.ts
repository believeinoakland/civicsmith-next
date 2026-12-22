// An ordinance or a resolution: an instrument of law, enacted or proposed; one type for both, which instrument it is a
// fact. Written from a measured proposed ordinance and a resolution inside a staff report. Minutes cite the instruments
// a body adopted by caption, and enact nothing, so the operative voice is required for every match and a caption is
// never enough. A document quoting an instrument at length does contain one, which `alsoSatisfies` says.

import type { View } from "@civicsmith/found-jurisdictions";
import type {
  Assessment,
  Change,
  ContentType,
  Entity,
  LawForm,
  Locate,
  Reading,
  Section,
  Signal,
} from "../../../contract.ts";
import { bySeverity, change, isMeaningful, worstSignificance } from "../../changes.ts";
import { textDigest } from "../../sha256.ts";
import { diffEntities } from "../entities.ts";
import { codeHeadingsIn, readDefinitions, readExceptions, readSections } from "../sections.ts";
import {
  allUses,
  anyMatch,
  codePatterns,
  enactmentNumber,
  enactmentPatterns,
  useRegex,
  vocabPatterns,
  type WordNeeds,
  wordsLacking,
} from "../vocab.ts";
import { counted, mergedHits, rawMergedHits, referenceBook, scanFlatMany, spend } from "../windows.ts";

// The jurisdiction's law words: the operative voice (a body enacting in the present), the recital that opens a ground
// (one is a quotation; a chain is how an instrument establishes its grounds), and codifying language.
const W = "law_words";
// What it reads by: lacking any of it, it answers its code and reads nothing.
const NEEDS: WordNeeds = { keys: { law_words: allUses(W) }, language: true };
const never = /(?!)/;
const enactingOf = (view: View): RegExp => useRegex(view, W, "enacting") ?? never;
const recitalOf = (view: View): RegExp => useRegex(view, W, "recital", "g") ?? never;
const codifyingOf = (view: View): RegExp => useRegex(view, W, "codifying", "g") ?? never;
const captions = (view: View) => enactmentPatterns(view, { blankNumber: true });
// The enacting body, immediately above its own caption.
const bodyEnds = (view: View): RegExp[] => vocabPatterns(view, "bodies", (re) => `(?:${re})[^A-Za-z0-9]{0,40}$`);

// Which caption is the instrument's own: the first whose preceding characters end in a body's name. Two earlier rules
// took the first caption anywhere, then the last before the enacting formula, and both read a number the instrument
// cites as its own; with none, there is none.
function ownCaption(
  text: string,
  caps: ReturnType<typeof captions>,
  bodies: readonly RegExp[],
  afterChars = 0,
): { kind: string; number: string | null; after: string } | null {
  let found: { kind: string; number: string | null; after: string } | null = null;
  mergedHits(text, caps, ({ m, tag }, _abs, w) => {
    // As printed and in capitals: a caption's body is set in capitals, and a profile may write its name either way.
    const before = w.buf.slice(Math.max(0, m.index - 120), m.index);
    if (!(anyMatch(bodies, before) || anyMatch(bodies, before.toUpperCase()))) return false;
    const at = m.index + m[0].length;
    found = {
      kind: tag.kind,
      number: enactmentNumber(tag.forms, m.groups?.num),
      after: afterChars ? w.buf.slice(at, at + afterChars) : "",
    };
    return true;
  });
  return found;
}

// How many matches a pattern bridging words with `\s` only holds: the same over the text as over its flattened form.
function countIn(text: string, re: RegExp): number {
  spend(text.length);
  const g = new RegExp(re.source, re.flags.includes("g") ? re.flags : `${re.flags}g`);
  let n = 0;
  while (g.exec(text) !== null) n++;
  return n;
}

const s = (r: Reading, k: string): string => (r[k] === null || r[k] === undefined ? "" : String(r[k]));

function regConfirmed(a: Reading, b: Reading): Assessment["confirmed"] {
  const intact = a.entities.filter((e) => b.entities.some((x) => x.key === e.key)).length;
  const facts = ["instrument", "number", "title"].filter((k) => s(a, k) && s(a, k) === s(b, k));
  if (!intact && !facts.length) return null;
  return { entries: b.entities.length, intact, facts };
}

const sectionsOf = (r: Reading): readonly Section[] => (Array.isArray(r.sections) ? (r.sections as Section[]) : []);
const listOf = <T>(r: Reading, k: string): readonly T[] => (Array.isArray(r[k]) ? (r[k] as T[]) : []);

/** What moved in the sections between two readings: a section whose heading, text, definitions or exceptions differ,
 *  or read on one side only, each an `instrument_changed` naming its path; with none on either side, nothing and why. */
export function sectionChanges(
  a: Reading,
  b: Reading,
  shows: Readonly<Record<string, (x: never) => unknown>>,
): { compared: boolean; changes: Change[] } {
  const sa = sectionsOf(a);
  const sb = sectionsOf(b);
  if (!sa.length && !sb.length) return { compared: false, changes: [] };
  const key = (x: Section): string => x.path.join("/");
  const ma = new Map(sa.map((x) => [key(x), x]));
  const mb = new Map(sb.map((x) => [key(x), x]));
  const inSec = (r: Reading, list: string, k: string, show: (x: never) => unknown): string =>
    listOf<{ section: readonly string[] | null }>(r, list)
      .filter((x) => x.section && x.section.join("/") === k)
      .map((x) => String(show(x as never)))
      .join("\u0000");
  const digest = (r: Reading, k: string): string | null => {
    const d = r.sectionDigests as Record<string, string> | undefined;
    return d?.[k] ?? null;
  };
  const changes: Change[] = [];
  for (const [k, was] of ma) {
    const now = mb.get(k);
    if (!now) {
      changes.push(change("instrument_changed", { key: "section", section: was.path, was: was.number, now: null }));
      continue;
    }
    const moved: string[] = [];
    if (String(was.heading ?? "") !== String(now.heading ?? "")) moved.push("heading");
    if (digest(a, k) !== digest(b, k)) moved.push("text");
    for (const [list, show] of Object.entries(shows))
      if (inSec(a, list, k, show) !== inSec(b, list, k, show)) moved.push(list);
    if (moved.length)
      changes.push(
        change("instrument_changed", {
          key: "section",
          section: now.path,
          moved,
          was: was.heading ?? was.number,
          now: now.heading ?? now.number,
        }),
      );
  }
  for (const [k, now] of mb)
    if (!ma.has(k))
      changes.push(change("instrument_changed", { key: "section", section: now.path, was: null, now: now.number }));
  return { compared: true, changes };
}

// The structure readings of an instrument or a code section.
function structure(view: View, raw: string, form: LawForm | null, locate: Locate) {
  const { sections, sectionsWhy } = readSections(raw, form, view, locate);
  const definitions = readDefinitions(raw, sections, locate, view);
  const exceptions = readExceptions(raw, sections, form, view, locate);
  const digests: Record<string, string> = {};
  for (const x of sections) digests[x.path.join("/")] = textDigest(raw, x.start, x.end);
  return {
    sections,
    sectionsWhy,
    sectionDigests: digests,
    definitions,
    exceptions,
    counts: {
      sections: sections.length,
      definitions: definitions.length,
      exceptions: exceptions.length,
      definitionsUnplaced: definitions.filter((d) => d.section === null).length,
      exceptionsUnplaced: exceptions.filter((e) => e.section === null).length,
    },
  };
}

export const regulation: ContentType = counted({
  key: "regulation",
  version: 1,
  watching: "substance",
  // Four families: the operative voice, a recital chain, the instrument's caption, codifying language. A code section
  // served by a codifier enacts nothing and is recognized by a heading of a code the view names opening it, or recurring.
  detect(ctx) {
    const lacking = wordsLacking(ctx.view, NEEDS);
    if (lacking) return { match: false, confidence: "none", why: lacking };
    const t = String(ctx.text ?? "");
    const signals: Signal[] = [];
    let enacting = false;
    let caption = false;
    let codeCites = 0;
    scanFlatMany(t, [{ re: enactingOf(ctx.view), on: () => void (enacting = true) }]);
    mergedHits(t, captions(ctx.view), () => void (caption = true));
    mergedHits(t, codePatterns(ctx.view), () => void codeCites++);
    if (enacting) signals.push({ code: "enacting_formula" });
    const recitals = countIn(t, recitalOf(ctx.view));
    if (recitals >= 2) signals.push({ code: "recital_chain", count: recitals });
    if (caption) signals.push({ code: "instrument_caption" });
    const codify = countIn(t, codifyingOf(ctx.view)) + codeCites;
    if (codify) signals.push({ code: "codification", count: codify });
    // A code section or charter article may quote an enacting clause, so a text opened or divided by a code's headings
    // is the code first; an instrument's own caption under its body still decides for the instrument.
    const heads = codeHeadingsIn(t, ctx.view);
    if ((heads.first || heads.count >= 2) && !ownCaption(t, captions(ctx.view), bodyEnds(ctx.view))) {
      signals.push({
        code: "code_headings",
        count: heads.count,
        ...(heads.label !== null ? { text: heads.label } : {}),
      });
      return { match: true, confidence: "certain", signals };
    }
    if (!enacting) return { match: false, confidence: "none" };
    if (recitals >= 2 || caption) return { match: true, confidence: "certain", signals };
    // An instrument with neither recitals nor a known caption still enacts: declining to narrow is the ladder working.
    return { match: true, confidence: "likely", signals };
  },
  // It does not decide whether the instrument was adopted: a proposed and an enacted ordinance read the same here, and
  // whether a body passed it is the minutes' business.
  parse(ctx) {
    const lacking = wordsLacking(ctx.view, NEEDS);
    if (lacking) return { entities: [], why: lacking };
    const raw = String(ctx.text ?? "");
    const locate = ctx.locate;
    let enacts = false;
    scanFlatMany(raw, [{ re: enactingOf(ctx.view), on: () => void (enacts = true) }]);
    const cap = ownCaption(raw, captions(ctx.view), bodyEnds(ctx.view), 2500);
    const number = cap?.number ?? null;
    // With no caption of its own, an instrument in the ordaining voice is an ordinance.
    const instrument = cap ? cap.kind : useRegex(ctx.view, W, "ordaining")?.test(raw) ? "ordinance" : null;
    // The title: the first substantial mostly-capitals sentence after the own caption (a blank of the template, such as
    // a sponsor line, may stand between them), with the template's own blanks taken out.
    let title: string | null = null;
    if (cap) {
      const blanks = vocabPatterns(ctx.view, "template_blanks", null, "g");
      for (const sentence of cap.after.split(/(?<=\.)\s+/)) {
        const t = sentence.trim();
        if (t.length < 40) continue;
        const letters = t.replace(/[^A-Za-z]/g, "");
        if (!letters.length) continue;
        if (t.replace(/[^A-Z]/g, "").length / letters.length < 0.85) continue;
        let u = t;
        for (const re of blanks) u = u.replace(re, " ");
        u = u.replace(/\s+/g, " ").trim();
        if (u.length < 40) continue;
        title = u.slice(0, 500);
        break;
      }
    }
    const recitals = countIn(raw, recitalOf(ctx.view));
    const book = referenceBook(locate);
    // Its own number is a document fact, not a reference to itself.
    const ownKey = number ? `${instrument}:${number}` : null;
    rawMergedHits(raw, enactmentPatterns(ctx.view), ({ m, tag }) => {
      const n = enactmentNumber(tag.forms, m.groups?.num);
      if (!n) return;
      const key = `${tag.kind}:${n}`;
      if (key === ownKey) return;
      book.take(key, "instrument", null, { instrument: tag.kind, number: n }, m.index);
    });
    rawMergedHits(raw, codePatterns(ctx.view), ({ m, tag }) => {
      const sec = m.groups?.sec ?? "";
      book.take(`${tag.key}:${sec}`, "code_section", null, { code: tag.key, section: sec }, m.index);
    });
    // Which form of law: an instrument enacts; a code section is read by the view's section headings; neither is a
    // stated null.
    const heads = cap ? null : codeHeadingsIn(raw, ctx.view);
    const form: LawForm | null =
      heads && (heads.first || heads.count >= 2) ? "code" : enacts || cap ? "instrument" : null;
    const st = structure(ctx.view, raw, form, locate);
    const entities: Entity[] = book.entities;
    return {
      entities,
      ...book.state(),
      form,
      formWhy: form ? null : "no_law_form",
      ...st,
      instrument,
      // Null means this instrument carries no number, a proposed one; `numberWhy` says which null.
      number,
      numberWhy: number ? null : cap ? "proposed_no_number" : "no_own_caption",
      title,
      recitals,
      alsoSatisfies: ctx.alsoSatisfies(),
      at: ctx.at,
    };
  },
  assess(a, b): Assessment {
    const readNothing = (x: Reading): boolean => !x.instrument && !x.entities.length && !sectionsOf(x).length;
    if (readNothing(a) || readNothing(b))
      return {
        meaningful: null,
        significance: null,
        changes: [],
        confirmed: null,
        sectionsCompared: false,
        why: "instrument_unread",
      };
    const changes: Change[] = [];
    // An instrument's own text moving at the same address is the serious one: what a body enacted is fixed.
    for (const k of ["instrument", "number", "title"])
      if (s(a, k) !== s(b, k))
        changes.push(change("instrument_changed", { key: k, was: a[k] ?? null, now: b[k] ?? null }));
    if (Number(a.recitals ?? 0) !== Number(b.recitals ?? 0))
      changes.push(change("instrument_changed", { key: "recitals", was: a.recitals ?? null, now: b.recitals ?? null }));
    if ((a.form || b.form) && s(a, "form") !== s(b, "form"))
      changes.push(change("instrument_changed", { key: "form", was: a.form ?? null, now: b.form ?? null }));
    const sec = sectionChanges(a, b, {
      definitions: (d: { term: string }) => d.term,
      exceptions: (e: { start: number; end: number; cites?: readonly string[] }) =>
        `${e.end - e.start}:${(e.cites ?? []).join(",")}`,
    });
    for (const e of sec.changes) changes.push(e);
    const d = diffEntities(a.entities, b.entities);
    for (const e of d.gone) changes.push(change("item_pulled", { key: e.key, label: e.label }));
    for (const e of d.appeared) changes.push(change("item_added", { key: e.key, label: e.label }));
    const sorted = bySeverity(changes);
    return {
      meaningful: isMeaningful(sorted),
      significance: worstSignificance(sorted),
      changes: sorted,
      confirmed: regConfirmed(a, b),
      sectionsCompared: sec.compared,
      ...(sec.compared ? {} : { sectionsWhy: "no_sections_either" }),
      why: sorted.length ? "instrument_changes" : "instrument_unchanged",
    };
  },
});
