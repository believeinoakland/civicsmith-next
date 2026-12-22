// A policy of a numbered series: recognized only when its header names a series the view gives, with a number that
// series reads. Measured first: the header reading was measured on 50 captured policies against a member's reading of
// each written before any reader existed.

import type { Assessment, Change, ContentType, PolicyHeader, Reading } from "../../../contract.ts";
import { bySeverity, change, isMeaningful, worstSignificance } from "../../changes.ts";
import { readPolicy } from "../policy.ts";
import { HEADER_FIELDS, headerAnchored, headerLabels, policySeries, readHeader } from "../policy-header.ts";
import { allUses, type WordNeeds, wordsLacking } from "../vocab.ts";
import { counted, spend } from "../windows.ts";
import { sectionChanges } from "./regulation.ts";

// What it reads by: its policy words, the law words a definition is read by, and its language. Lacking any of it, it
// answers its code and reads nothing.
const NEEDS: WordNeeds = {
  keys: { policy_words: allUses("policy_words"), law_words: ["defines", "as_used", "defined_part", "term_word"] },
  language: true,
};

export const policy: ContentType = counted({
  key: "policy",
  version: 1,
  watching: "substance",
  detect(ctx) {
    const series = policySeries(ctx.view);
    if (!series.length || !headerLabels(ctx.view).length)
      return { match: false, confidence: "none", why: "no_policy_vocabulary" };
    const lacking = wordsLacking(ctx.view, NEEDS);
    if (lacking) return { match: false, confidence: "none", why: lacking };
    // A header's type is read only from an anchor, so a text with none is refused without being cut into lines.
    const text = String(ctx.text ?? "");
    spend(text.length * series.length);
    const hd = headerAnchored(ctx.view, text) ? readHeader(ctx.view, text).header : null;
    if (!hd || !hd.type) return { match: false, confidence: "none", why: "no_series_line" };
    if (!hd.number) return { match: false, confidence: "none", why: "no_series_number" };
    return {
      match: true,
      confidence: "certain",
      signals: [
        { code: "policy_header", text: `${hd.type.text} ${hd.number.text}` },
        { code: "header_fields", count: HEADER_FIELDS.length - hd.missing.length },
      ],
    };
  },
  parse(ctx) {
    const lacking = wordsLacking(ctx.view, NEEDS);
    if (lacking) return { entities: [], why: lacking };
    return {
      entities: [],
      ...readPolicy(ctx.view, String(ctx.text ?? ""), ctx.locate),
      alsoSatisfies: ctx.alsoSatisfies(),
      at: ctx.at,
    };
  },
  // A header field or a section that moved, or one read on one side only, each an `instrument_changed` naming it; a
  // reading neither side gave is said, never claimed.
  assess(a: Reading, b: Reading): Assessment {
    const changes: Change[] = [];
    const ha = (a.header as PolicyHeader | null | undefined) ?? null;
    const hb = (b.header as PolicyHeader | null | undefined) ?? null;
    let headerWhy: "header_one_side" | "header_neither" | null = null;
    if (ha && hb) {
      for (const f of HEADER_FIELDS) {
        const va = ha[f];
        const vb = hb[f];
        const was = va ? (va.date ?? va.text) : null;
        const now = vb ? (vb.date ?? vb.text) : null;
        if (String(was ?? "") !== String(now ?? ""))
          changes.push(change("instrument_changed", { key: `header.${f}`, was, now }));
      }
    } else headerWhy = ha || hb ? "header_one_side" : "header_neither";
    const sa = Array.isArray(a.sections) ? a.sections : [];
    const sb = Array.isArray(b.sections) ? b.sections : [];
    let sectionsWhy: "sections_one_side" | "sections_neither" | null = null;
    if (sa.length && sb.length) {
      const sec = sectionChanges(a, b, {
        definitions: (d: { term: string }) => d.term,
        applicability: (p: { start: number; end: number }) => p.end - p.start,
        responsibilities: (r: { party: string; step: string; action: string }) =>
          `${r.party}\u0001${r.step}\u0001${r.action}`,
        timeframes: (t: { text: string }) => t.text,
      });
      for (const e of sec.changes) changes.push(e);
    } else sectionsWhy = sa.length || sb.length ? "sections_one_side" : "sections_neither";
    if (headerWhy && sectionsWhy)
      return {
        meaningful: null,
        significance: null,
        changes: [],
        confirmed: null,
        headerWhy,
        sectionsWhy,
        why: "policy_unread",
      };
    const sorted = bySeverity(changes);
    return {
      meaningful: isMeaningful(sorted),
      significance: worstSignificance(sorted),
      changes: sorted,
      confirmed: null,
      headerCompared: !headerWhy,
      headerWhy,
      sectionsCompared: !sectionsWhy,
      sectionsWhy,
      why: sorted.length ? "policy_changes" : "policy_unchanged",
    };
  },
});
