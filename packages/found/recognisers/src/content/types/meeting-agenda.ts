// A meeting agenda: the legislation a body will take up, item by item. Written from a measured committee agenda: each
// item's file number alone on its line (the record's own id, so the key), labeled `Subject:` and `From:` blocks before
// it, the item number on the line above it, and page furniture that can fall between an item's parts at a page break.
// A reading is a list of legislation references; what the body did with each is the minutes'.

import type { View } from "@civicsmith/found-jurisdictions";
import type { Assessment, Change, ContentType, Entity, Signal } from "../../../contract.ts";
import { bySeverity, change, isMeaningful, worstSignificance } from "../../changes.ts";
import { diffEntities, entity, furnitureRecurs, intactCount, readAgain } from "../entities.ts";
import { anyMatch, lineEnd, vocabPatterns } from "../vocab.ts";
import { counted, countLines, eachLine, lineTable, spend } from "../windows.ts";

// The record's file number alone on its line: its shape is the view's, its anchoring this reader's, because an inline
// mention in a recommendation's prose is a cross-reference, not an item on this agenda.
const fileLines = (view: View): RegExp[] => vocabPatterns(view, "file_numbers", (re) => `^\\s*(${re})\\s*$`);
export const fileKey = (pats: readonly RegExp[], line: string): string | null => {
  for (const re of pats) {
    const m = re.exec(line);
    if (m) return m[1] ?? null;
  }
  return null;
};
const ITEM_LINE = /^\d+(?:\.\d+)*$/;
// The masthead, line-anchored: never a sentence holding the word.
const AGENDA_MASTHEAD = /^(?:Meeting\s+)?Agenda(?:\s*[-–—]\s*\S.*)?$/i;
// What any clerk's print carries; a jurisdiction's own furniture is the view's.
const FURNITURE = [
  /^Page \d+$/i,
  /^Printed on /i,
  /^Agenda(?:\s*-.*)?$/i,
  /^View Report$/i,
  /^Attachments:$/i,
  /^Sponsors:$/i,
  /^[A-Z][a-z]+day, [A-Z][a-z]+ \d{1,2}, \d{4}$/,
];
const furnitureOf = (view: View): ((l: string) => boolean) => {
  const local = vocabPatterns(view, "furniture");
  return (l) => FURNITURE.some((re) => re.test(l)) || anyMatch(local, l);
};

const MONTHS: Readonly<Record<string, number>> = {
  january: 0,
  february: 1,
  march: 2,
  april: 3,
  may: 4,
  june: 5,
  july: 6,
  august: 7,
  september: 8,
  october: 9,
  november: 10,
  december: 11,
};
export const longDate = (s: string): string | null => {
  const m = /([A-Za-z]+) (\d{1,2}), (\d{4})/.exec(String(s ?? ""));
  if (!m) return null;
  const mo = MONTHS[(m[1] ?? "").toLowerCase()];
  if (mo === undefined) return null;
  return new Date(Date.UTC(Number(m[3]), mo, Number(m[2]))).toISOString().slice(0, 10);
};

export const meetingAgenda: ContentType = counted({
  key: "meeting_agenda",
  version: 1,
  watching: "membership",
  // The self-naming is a rate, not a word: minutes of the same meeting carry the same file-number lines and blocks and
  // say "Agenda" against nearly every item, a reference read as membership. A masthead recurs once per page.
  detect(ctx) {
    const t = String(ctx.text ?? "");
    const signals: Signal[] = [];
    const filePats = fileLines(ctx.view);
    let files = 0;
    eachLine(t, (l) => {
      if (fileKey(filePats, l) !== null) files++;
    });
    if (files) signals.push({ code: "file_number_lines", count: files });
    spend(t.length * 3);
    const blocks = /\bSubject:/.test(t) && /\bRecommendation:/.test(t);
    if (blocks) signals.push({ code: "item_blocks" });
    const named = countLines(t, AGENDA_MASTHEAD);
    const furniture = named >= furnitureRecurs;
    if (furniture) signals.push({ code: "self_named_furniture", count: named });
    else if (named) signals.push({ code: "self_named_once", count: named });
    const isFurn = furnitureOf(ctx.view);
    if (
      /Roll Call/i.test(t) ||
      eachLine(t, (l) => {
        const x = l.trim();
        return !!x && !FURNITURE.some((re) => re.test(x)) && isFurn(x);
      })
    )
      signals.push({ code: "front_matter" });
    if (files && blocks && furniture) return { match: true, confidence: "certain", signals };
    // A one-page agenda names itself once; one that never names itself is not one, however many numbers it lists.
    if (named >= 1 && signals.length >= 3) return { match: true, confidence: "likely", signals };
    return { match: false, confidence: "none" };
  },
  // Every reference is a file number alone on its line, so that line's offset is the reference's and the locator
  // places it; the description may sit on the page before, so its position is not the one recorded.
  parse(ctx) {
    const raw = String(ctx.text ?? "");
    const L = lineTable(raw);
    const locate = ctx.locate;
    const bodyEnds = vocabPatterns(ctx.view, "bodies", lineEnd);
    const memberTitles = vocabPatterns(ctx.view, "member_titles");
    let date: string | null = null;
    let body: string | null = null;
    for (let i = 0; i < Math.min(L.length, 60); i++) {
      const l = L.get(i);
      if (!date && /^[A-Za-z]+day, [A-Za-z]+ \d{1,2}, \d{4}$/.test(l)) date = longDate(l);
      if (!body && anyMatch(bodyEnds, l) && !anyMatch(memberTitles, l)) body = l.replace(/^[*\s]+/, "").trim() || null;
      if (date && body) break;
    }
    const filePats = fileLines(ctx.view);
    const isFurniture = furnitureOf(ctx.view);
    const entities: Entity[] = [];
    const seen = new Map<string, Entity>();
    let subject: string | null = null;
    let from: string | null = null;
    let expect: string | null = null;
    for (let i = 0; i < L.length; i++) {
      const line = L.get(i);
      if (!line) continue;
      // A label on its own line with the value following (measured), or the value on the label's line.
      const lab = /^(Subject|From):\s*(.*)$/.exec(line);
      if (lab) {
        if (lab[2]) {
          if (lab[1] === "Subject") subject = lab[2];
          else from = lab[2];
          expect = null;
        } else expect = lab[1] ?? null;
        continue;
      }
      if (expect) {
        if (expect === "Subject") subject = line;
        else from = line;
        expect = null;
        continue;
      }
      const key = fileKey(filePats, line);
      if (key === null) continue;
      const known = seen.get(key);
      if (known) {
        readAgain(known, locate(L.start(i)));
        continue;
      }
      // The item number immediately precedes the file line; a section item with no Subject block takes its heading
      // from the nearest substantive line above.
      let item: string | null = null;
      let heading: string | null = null;
      for (let j = i - 1, hops = 0; j >= 0 && hops < 8; j--) {
        const prev = L.get(j);
        if (!prev) continue;
        hops++;
        if (item === null && ITEM_LINE.test(prev)) {
          item = prev;
          continue;
        }
        const prevFile = fileKey(filePats, prev) !== null;
        if (isFurniture(prev) || prevFile) {
          if (prevFile) break;
          continue;
        }
        heading = prev;
        break;
      }
      const label = subject ?? heading;
      const e = entity(
        key,
        "legislation",
        label === null ? null : label.slice(0, 160),
        { subject, from, item },
        locate(L.start(i)),
      );
      entities.push(e);
      seen.set(key, e);
      subject = null;
      from = null;
    }
    return {
      entities,
      body,
      bodyWhy: body ? null : bodyEnds.length ? "no_body_line" : "no_body_vocabulary",
      date,
      referencesWhy: filePats.length ? null : "no_file_number_form",
      alsoSatisfies: ctx.alsoSatisfies(),
      at: ctx.at,
    };
  },
  assess(a, b): Assessment {
    if (!a.entities.length || !b.entities.length)
      return { meaningful: null, significance: null, changes: [], confirmed: null, why: "agenda_unread" };
    const d = diffEntities(a.entities, b.entities);
    const changes: Change[] = [];
    // An item removed from a published agenda is the quiet substitution: an agenda is one meeting's list, not a window.
    for (const e of d.gone) changes.push(change("item_pulled", { key: e.key, label: e.label }));
    for (const alt of d.altered)
      changes.push(change("item_changed", { key: alt.entity.key, label: alt.entity.label, moved: alt.moved }));
    // Items arriving is what a supplemental agenda is.
    for (const e of d.appeared) changes.push(change("item_added", { key: e.key, label: e.label }));
    const sorted = bySeverity(changes);
    const intact = intactCount(a.entities, b.entities);
    return {
      meaningful: isMeaningful(sorted),
      significance: worstSignificance(sorted),
      changes: sorted,
      confirmed: intact ? { entries: b.entities.length, intact } : null,
      why: sorted.length ? "agenda_changes" : "agenda_unchanged",
    };
  },
});
