// A staff report: written by staff to a body, recommending that it act. Written from a measured agenda report: a
// memorandum header (TO, FROM, SUBJECT, DATE) as one block at the top, the house template's section headings alone on
// their lines, a sign-off, and a whole resolution inside it, so it is also an instrument. Phrases are matched over the
// flattened text, because the producer breaks words across lines; only headings stay line-anchored. A reading claims
// who addressed whom, on what, what was recommended, and which instruments and code sections it points at.

import type { View } from "@civicsmith/found-jurisdictions";
import type { Assessment, Change, ContentType, Reading, Signal, TaggedPattern } from "../../../contract.ts";
import { bySeverity, change, isMeaningful, worstSignificance } from "../../changes.ts";
import { diffEntities, flatten } from "../entities.ts";
import {
  allMatches,
  allUses,
  codePatterns,
  enactmentNumber,
  enactmentPatterns,
  inProse,
  usePatterns,
  useRegex,
  vocabPatterns,
  vocabRegex,
  vocabulary,
  type WordNeeds,
  wordsLacking,
} from "../vocab.ts";
import {
  counted,
  eachLine,
  flatFirst,
  flatPrefix,
  lineTable,
  rawMergedHits,
  referenceBook,
  scanFlatMany,
  spend,
} from "../windows.ts";

// The jurisdiction's report words: the memorandum header's labels, one use for each field; the recommendation's heading;
// and the sign-off.
const W = "report_words";
// What it reads by: lacking any of it, it answers its code and reads nothing.
const NEEDS: WordNeeds = { keys: { report_words: allUses(W), law_words: ["code_part"] }, language: false };
const MEMO_FIELDS = ["to", "from", "subject", "date"] as const;
type MemoField = (typeof MEMO_FIELDS)[number];
const memoLabels = (view: View): TaggedPattern<MemoField>[] =>
  MEMO_FIELDS.flatMap((field) => usePatterns(view, W, `memo_${field}`, null, "g").map((re) => ({ re, tag: field })));
const MEMO_PREFIX = 4096;
const MEMO_BEYOND = 3000;
// The template's sections are the jurisdiction's house template, each tested as a heading on its own line.
const sectionPatterns = (view: View): RegExp[] => vocabPatterns(view, "report_sections");
// A heading line is short: 64 characters admits the longest measured heading and excludes prose.
const HEADING_MAX = 64;
// What is kept of a recommendation when no heading follows it.
export const RECOMMENDATION_MAX = 50000;
const titlePatterns = (view: View): RegExp[] => vocabPatterns(view, "report_titles");

type MemoFields = Partial<Record<MemoField, string | null>>;

// The memorandum header as a block: agendas and minutes carry `Subject:` and `From:` once per item the length of the
// document, so the test is three labels within 250 characters starting in the first 2,500, never their presence.
// Each field ends where the next label anywhere in the document begins. Only the top of the document is read.
function memoHeader(view: View, text: string): { fields: MemoFields; labels: number; span: number; at: number } | null {
  const labels = memoLabels(view);
  if (!labels.length) return null;
  const flat = flatPrefix(text, MEMO_PREFIX);
  let beyond: boolean | null = null;
  const labelBeyond = (): boolean => {
    if (beyond === null) {
      beyond = false;
      scanFlatMany(
        text,
        labels.map(({ re }) => ({ re, on: () => void (beyond = true) })),
        { fromAbs: MEMO_BEYOND },
      );
    }
    return beyond;
  };
  const hits = allMatches(labels, flat).map(({ m, tag }) => ({ i: m.index, k: tag, n: m[0].length }));
  const lengthAt = new Map(hits.map((h) => [h.i, h.n]));
  for (let a = 0; a < hits.length; a++) {
    const ha = hits[a] as { i: number; k: MemoField };
    if (ha.i > 2500) break;
    const seen = new Map<MemoField, number>();
    for (let b = a; b < hits.length; b++) {
      const hb = hits[b] as { i: number; k: MemoField };
      if (!seen.has(hb.k)) seen.set(hb.k, hb.i);
      if (seen.size < 3) continue;
      if (hb.i - ha.i > 250) break;
      // Every label of the block, not only the three that reached the threshold.
      for (let c = b + 1; c < hits.length && (hits[c] as { i: number }).i - ha.i <= 250; c++) {
        const hc = hits[c] as { i: number; k: MemoField };
        if (!seen.has(hc.k)) seen.set(hc.k, hc.i);
      }
      const all = hits.map((h) => h.i).filter((x) => x < MEMO_BEYOND);
      const fields: MemoFields = {};
      for (const [k, i] of seen) {
        const near = all.find((x) => x > i);
        const next =
          near !== undefined
            ? near
            : hits.some((h) => h.i >= MEMO_BEYOND) || (flat.length >= MEMO_PREFIX && labelBeyond())
              ? MEMO_BEYOND
              : null;
        // The value follows its label: what the label matched is dropped, then the space before the value.
        const rest = flat
          .slice(i, next !== null ? Math.min(next, i + 200) : i + 160)
          .slice(lengthAt.get(i) ?? 0)
          .replace(/^\s*/, "");
        fields[k] = rest.trim() || null;
      }
      return { fields, labels: seen.size, span: hb.i - ha.i, at: ha.i };
    }
  }
  return null;
}

// Which of the template's sections appear as headings.
function reportSections(raw: string, sections: readonly RegExp[]): number[] {
  const found: number[] = [];
  eachLine(raw, (line) => {
    const l = line.trim();
    if (!l || l.length > HEADING_MAX) return;
    for (let i = 0; i < sections.length; i++) if ((sections[i] as RegExp).test(l) && !found.includes(i)) found.push(i);
  });
  return found;
}

// A file number is not line-anchored here: a report is about one matter and cites its number in prose.
const fileRefs = (view: View) => vocabPatterns(view, "file_numbers", inProse, "g").map((re) => ({ re, tag: null }));

const recommendationOf = (r: Reading): string => (typeof r.recommendation === "string" ? r.recommendation : "");

function reportConfirmed(a: Reading, b: Reading): Assessment["confirmed"] {
  const intact = a.entities.filter((e) => b.entities.some((x) => x.key === e.key)).length;
  const recommendation = !!recommendationOf(a) && recommendationOf(a) === recommendationOf(b);
  if (!intact && !recommendation) return null;
  return { entries: b.entities.length, intact, recommendationUnchanged: recommendation };
}

export const staffReport: ContentType = counted({
  key: "staff_report",
  version: 1,
  // A narrative making a case, not a list: its substance is the unit.
  watching: "substance",
  // Certain needs the memorandum header and the template's sections: a report is both addressed as a memorandum and
  // sectioned by the template, where minutes and agendas each give a memo-shaped span somewhere.
  detect(ctx) {
    const lacking = wordsLacking(ctx.view, NEEDS);
    if (lacking) return { match: false, confidence: "none", why: lacking };
    const t = String(ctx.text ?? "");
    const signals: Signal[] = [];
    const memo = memoHeader(ctx.view, t);
    if (memo) signals.push({ code: "memo_header", count: memo.labels });
    const secs = reportSections(t, sectionPatterns(ctx.view));
    if (secs.length) signals.push({ code: "template_sections", count: secs.length });
    spend(t.length * 2);
    const signoff = !!useRegex(ctx.view, W, "signoff")?.test(t);
    if (signoff) signals.push({ code: "staff_signoff" });
    const titles = titlePatterns(ctx.view);
    const titled = eachLine(t, (l) => titles.some((re) => re.test(l.trim())));
    if (titled) signals.push({ code: "self_titled" });
    if (memo && secs.length >= 3) return { match: true, confidence: "certain", signals };
    if (secs.length >= 3 && (signoff || titled)) return { match: true, confidence: "likely", signals };
    if (memo && signoff && titled) return { match: true, confidence: "likely", signals };
    return { match: false, confidence: "none" };
  },
  // References are cited inline, so each pattern runs over the raw text with `\s+` for a line break and the match's own
  // offset is what the locator is given. A citation split mid-word by the producer is absent, not misplaced.
  parse(ctx) {
    const lacking = wordsLacking(ctx.view, NEEDS);
    if (lacking) return { entities: [], why: lacking };
    const raw = String(ctx.text ?? "");
    const locate = ctx.locate;
    const memo = memoHeader(ctx.view, raw);
    const heading = useRegex(ctx.view, W, "recommendation_heading") ?? /(?!)/;
    const f: MemoFields = memo?.fields ?? {};
    const sections = sectionPatterns(ctx.view);
    const secs = reportSections(raw, sections);
    // The recommendation, read whole from its heading to the next heading: a member is never told it recommends less
    // than it does. Only one with no heading after it is cut, and says so with its full length. Else the sentence the
    // jurisdiction's reports open a recommendation with. Null means none was found, never that it recommends nothing.
    let recommendation: string | null = null;
    let recommendationLength: number | null = null;
    let recommendationCut = false;
    const lines = lineTable(raw);
    for (let i = 0; i < lines.length; i++) {
      const h = lines.get(i);
      if (!heading.test(h) || h.length > HEADING_MAX || !sections.some((re) => re.test(h))) continue;
      const body: string[] = [];
      let kept = 0;
      let total = 0;
      for (let j = i + 1; j < lines.length; j++) {
        const l = lines.get(j);
        if (!l) continue;
        if (l.length <= HEADING_MAX && !heading.test(l) && sections.some((re) => re.test(l))) break;
        total += l.length + 1;
        if (kept < RECOMMENDATION_MAX) {
          body.push(l);
          kept += l.length + 1;
        }
      }
      if (body.length) {
        const whole = flatten(body.join(" ")).trim();
        recommendationLength = total - 1;
        recommendationCut = whole.length > RECOMMENDATION_MAX;
        recommendation = recommendationCut ? whole.slice(0, RECOMMENDATION_MAX).trim() : whole;
      }
      break;
    }
    if (!recommendation) {
      let best: { m: string[]; abs: number } | null = null;
      for (const e of vocabulary(ctx.view, "recommendation_openers")) {
        const re = vocabRegex(e.pattern, (s) => `(?<![A-Za-z0-9])(?:${s})(?![A-Za-z0-9])[^.]{0,500}\\.`);
        const m = re ? flatFirst(raw, re) : null;
        if (m && (!best || m.abs < best.abs)) best = m;
      }
      if (best) recommendation = (best.m[0] ?? "").trim();
    }
    // Each key is one the source assigned; a reference cited again is another occurrence of the one.
    const book = referenceBook(locate);
    rawMergedHits(raw, enactmentPatterns(ctx.view), ({ m, tag }) => {
      const n = enactmentNumber(tag.forms, m.groups?.num);
      if (!n) return;
      book.take(`${tag.kind}:${n}`, "instrument", null, { instrument: tag.kind, number: n }, m.index);
    });
    rawMergedHits(raw, fileRefs(ctx.view), ({ m }) => {
      const n = m[1] ?? "";
      book.take(`file:${n}`, "legislation", null, { file: n }, m.index);
    });
    rawMergedHits(raw, codePatterns(ctx.view), ({ m, tag }) => {
      const sec = m.groups?.sec ?? "";
      book.take(`${tag.key}:${sec}`, "code_section", null, { code: tag.key, section: sec }, m.index);
    });
    spend(raw.length * 2);
    return {
      entities: book.entities,
      ...book.state(),
      to: f.to ?? null,
      from: f.from ?? null,
      subject: f.subject ?? null,
      date: f.date ?? null,
      recommendation,
      ...(recommendationCut ? { recommendationCut: true, recommendationLength } : {}),
      sections: secs.length,
      signedOff: !!useRegex(ctx.view, W, "signoff")?.test(raw),
      alsoSatisfies: ctx.alsoSatisfies(),
      at: ctx.at,
    };
  },
  assess(a, b): Assessment {
    // A reading with no recommendation and no references on either side is a failed reader, never a report emptied.
    const readNothing = (x: Reading): boolean => !x.entities.length && !x.recommendation;
    if (readNothing(a) || readNothing(b))
      return { meaningful: null, significance: null, changes: [], confirmed: null, why: "report_unread" };
    const changes: Change[] = [];
    // What staff advised a body to do, changing after publication at the same address, is the record's subject.
    const moved = recommendationOf(a) !== recommendationOf(b);
    if (moved)
      changes.push(change("recommendation_changed", { was: a.recommendation ?? null, now: b.recommendation ?? null }));
    for (const k of ["to", "from", "subject", "date"] as const)
      if (String(a[k] ?? "") !== String(b[k] ?? ""))
        changes.push(
          change("item_changed", { key: k, label: k, moved: [{ fact: k, was: a[k] ?? null, now: b[k] ?? null }] }),
        );
    const d = diffEntities(a.entities, b.entities);
    for (const e of d.gone) changes.push(change("item_pulled", { key: e.key, label: e.label }));
    for (const e of d.appeared) changes.push(change("item_added", { key: e.key, label: e.label }));
    const sorted = bySeverity(changes);
    return {
      meaningful: isMeaningful(sorted),
      significance: worstSignificance(sorted),
      changes: sorted,
      confirmed: reportConfirmed(a, b),
      why: sorted.length ? (moved ? "report_changes_and_recommendation" : "report_changes") : "report_unchanged",
    };
  },
});
