// A meeting agenda: the legislation a body will take up, item by item. Written from a measured committee agenda: each
// item's file number alone on its line (the record's own id, so the key), labeled `Subject:` and `From:` blocks before
// it, the item number on the line above it, and page furniture that can fall between an item's parts at a page break.
// A reading is a list of legislation references; what the body did with each is the minutes'.

import type { View } from "@civicsmith/found-jurisdictions";
import type { Assessment, Change, ContentType, Entity, Signal, Stretch } from "../../../contract.ts";
import { bySeverity, change, isMeaningful, worstSignificance } from "../../changes.ts";
import { awaitedValue, unmarked } from "../awaited.ts";
import { datedFurnitureLine, longDate, longDateLine, MONTH_DAY_YEAR_LINE } from "../dates.ts";
import { diffEntities, entity, furnitureRecurs, intactCount, readAgain } from "../entities.ts";
import {
  allUses,
  anyMatch,
  lineEnd,
  usePatterns,
  useRegex,
  vocabPatterns,
  type WordNeeds,
  wordsLacking,
} from "../vocab.ts";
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
/** The rank of an item's number: 2 of `2.2`, 1 of a page's bare `4`. */
export const rankOf = (item: string): number => item.split(".").length;
// A line that begins with a word in small letters goes on with the sentence above it. The mark of a list (`a)`, `ii.`)
// is no word, nor is a bullet that its font writes as a letter (`o View Report`), nor an address or a file's name.
const GOES_ON =
  /^(?![ivx]+[.)]|[lnoqv]\s+\P{Ll})(?:\p{Ll}[,;]?(?=\s)|\p{Ll}[\p{L}'’/&—–-][\p{L}\p{N}'’/()&—–-]*[.,:;!?…"”]*(?=\s|$))/u;
// A line that ends in a word in small letters, with no stop, has not ended its sentence.
const UNENDED = /(?:^|[\s(])\p{Ll}[\p{L}'’-]*$/u;
/** What was read since the item before: the last subject and sender, and the one whose value is awaited; how many of each;
 *  where the first subject's label stands; the first item number of each rank after the last subject; and whether that
 *  subject may be another item's, for another number of one rank followed, or one that may have been an item's. */
type Block = {
  readonly subject: string | null;
  readonly from: string | null;
  readonly expect: "subject" | "from" | null;
  readonly subjects: number;
  readonly senders: number;
  readonly opens: number | null;
  readonly items: ReadonlyMap<number, string>;
  readonly passed: boolean;
};
const NONE: ReadonlyMap<number, string> = new Map();
const NOTHING: Block = Object.freeze({
  subject: null,
  from: null,
  expect: null,
  subjects: 0,
  senders: 0,
  opens: null,
  items: NONE,
  passed: false,
});
// The jurisdiction's agenda words: the masthead (line-anchored, never a sentence holding the word), the print furniture
// a clerk's agenda carries on every page, the roll-call mark, the labeled item blocks. A jurisdiction's own furniture
// is also its `furniture`.
const W = "agenda_words";
// What it reads by: lacking any of it, it answers its code and reads nothing.
const NEEDS: WordNeeds = { keys: { agenda_words: allUses(W) }, language: true };
// The print furniture: the agenda's own, then a dated line in the view's language.
const printFurniture = (view: View): RegExp[] => [...usePatterns(view, W, "furniture"), datedFurnitureLine(view)];
const furnitureOf = (view: View, print: readonly RegExp[]): ((l: string) => boolean) => {
  const local = vocabPatterns(view, "furniture");
  return (l) => print.some((re) => re.test(l)) || anyMatch(local, l);
};
/** Whether a line begins an item's recommendation, which stands after its subject and its sender, in the agenda and in the
 *  minutes that repeat its blocks. */
export const recommends = (view: View): ((l: string) => boolean) => {
  const mark = useRegex(view, W, "recommendation_mark");
  return (l) => mark?.exec(l)?.index === 0;
};
// A labeled line: its value on the line (group 1), or empty with the value on the next line.
export const labelOf = (pats: readonly RegExp[], line: string): string | null => {
  for (const re of pats) {
    const m = re.exec(line);
    if (m) return m[1] ?? "";
  }
  return null;
};

export const meetingAgenda: ContentType = counted({
  key: "meeting_agenda",
  version: 2,
  watching: "membership",
  // The self-naming is a rate, not a word: minutes of the same meeting carry the same file-number lines and blocks and
  // say "Agenda" against nearly every item, a reference read as membership. A masthead recurs once per page.
  detect(ctx) {
    const t = String(ctx.text ?? "");
    const lacking = wordsLacking(ctx.view, NEEDS);
    if (lacking) return { match: false, confidence: "none", why: lacking };
    const signals: Signal[] = [];
    const filePats = fileLines(ctx.view);
    let files = 0;
    eachLine(t, (l) => {
      if (fileKey(filePats, l) !== null) files++;
    });
    if (files) signals.push({ code: "file_number_lines", count: files });
    spend(t.length * 3);
    const subjectMark = useRegex(ctx.view, W, "subject_mark");
    const recommendationMark = useRegex(ctx.view, W, "recommendation_mark");
    const blocks = !!subjectMark && !!recommendationMark && subjectMark.test(t) && recommendationMark.test(t);
    if (blocks) signals.push({ code: "item_blocks" });
    const masthead = useRegex(ctx.view, W, "masthead");
    const named = masthead ? countLines(t, masthead) : 0;
    const furniture = named >= furnitureRecurs;
    if (furniture) signals.push({ code: "self_named_furniture", count: named });
    else if (named) signals.push({ code: "self_named_once", count: named });
    const print = printFurniture(ctx.view);
    const isFurn = furnitureOf(ctx.view, print);
    const rollCall = useRegex(ctx.view, W, "roll_call");
    if (
      rollCall?.test(t) ||
      eachLine(t, (l) => {
        const x = l.trim();
        return !!x && !print.some((re) => re.test(x)) && isFurn(x);
      })
    )
      signals.push({ code: "front_matter" });
    if (files && blocks && furniture) return { match: true, confidence: "certain", signals };
    // A one-page agenda names itself once; one that never names itself is not one, however many numbers it lists.
    if (named >= 1 && signals.length >= 3) return { match: true, confidence: "likely", signals };
    return { match: false, confidence: "none" };
  },
  // Every reference is a file number alone on its line, so that line's offset is the reference's and the locator
  // places it. The item's subject stands before that line, perhaps on the page before, and is told by its own offset.
  parse(ctx) {
    const lacking = wordsLacking(ctx.view, NEEDS);
    if (lacking) return { entities: [], why: lacking };
    const raw = String(ctx.text ?? "");
    const L = lineTable(raw);
    const locate = ctx.locate;
    const bodyEnds = vocabPatterns(ctx.view, "bodies", lineEnd);
    const memberTitles = vocabPatterns(ctx.view, "member_titles");
    let date: string | null = null;
    let body: string | null = null;
    const dateLine = longDateLine(ctx.view, true);
    for (let i = 0; i < Math.min(L.length, 60); i++) {
      const l = L.get(i);
      if (!date && dateLine.test(l)) date = longDate(ctx.view, l);
      if (!body && anyMatch(bodyEnds, l) && !anyMatch(memberTitles, l)) body = unmarked(l) || null;
      if (date && body) break;
    }
    const filePats = fileLines(ctx.view);
    // A page's head may give the masthead and the day too, which are no item's words.
    const masthead = usePatterns(ctx.view, W, "masthead");
    const print = [...printFurniture(ctx.view), ...masthead, MONTH_DAY_YEAR_LINE];
    const isFurniture = furnitureOf(ctx.view, print);
    const subjectLabel = usePatterns(ctx.view, W, "subject_label");
    const fromLabel = usePatterns(ctx.view, W, "from_label");
    const valueBy = awaitedValue(L, {
      page: (l) => anyMatch(print, l),
      local: (l) => isFurniture(l) || unmarked(l) === body,
      label: (l) => labelOf(subjectLabel, l) !== null || labelOf(fromLabel, l) !== null,
      ends: recommends(ctx.view),
    });
    const entities: Entity[] = [];
    const seen = new Map<string, Entity>();
    let block: Block = NOTHING;
    let last: { -readonly [K in keyof Stretch]: Stretch[K] } | null = null;
    // The last line that was not empty, and the last that gave a label or its value.
    let above = "";
    let line = "";
    let labeled = -1;
    for (let i = 0; i < L.length; i++) {
      if (!L.get(i)) continue;
      above = line;
      line = L.get(i);
      // A label on its own line with the value following (measured), or the value on the label's line.
      const subjectAt = labelOf(subjectLabel, line);
      const fromAt = subjectAt === null ? labelOf(fromLabel, line) : null;
      if (subjectAt !== null || fromAt !== null) {
        const which = subjectAt !== null ? "subject" : "from";
        labeled = i;
        // A label with no value has none: the value of the one before it is another item's.
        const value = (subjectAt ?? fromAt) || null;
        const told = { ...block, [which]: value, expect: value === null ? which : null } as const;
        block =
          which === "from"
            ? { ...told, senders: block.senders + 1 }
            : { ...told, subjects: block.subjects + 1, opens: block.opens ?? L.start(i), items: NONE, passed: false };
        continue;
      }
      const key = fileKey(filePats, line);
      if (key === null) {
        // An item's number is never the value of a label that has none, and none is awaited past it.
        if (ITEM_LINE.test(line)) {
          if (block === NOTHING) continue;
          const rank = rankOf(line);
          const first = block.items.get(rank);
          const items = first === undefined ? new Map([...block.items, [rank, line]]) : block.items;
          block = { ...block, expect: null, items, passed: block.passed || (first ?? line) !== line };
        } else if (block.expect !== null) {
          const { value, awaited } = valueBy(block.expect, block[block.expect], line, above);
          if (value === line) labeled = i;
          block = { ...block, [block.expect]: value, expect: awaited ? block.expect : null };
        }
        continue;
      }
      // A sentence may be broken so that a number it names makes a line by itself. One behind an item's number is an
      // item's.
      if (!ITEM_LINE.test(above)) {
        const before = L.get(i - 1);
        if (before.endsWith(",")) continue;
        if (GOES_ON.test(L.get(i + 1))) {
          // Where the line above is no sentence's, it may be an item's all the same, and the subject its own.
          if (block !== NOTHING && (labeled === i - 1 || !UNENDED.test(before))) block = { ...block, passed: true };
          continue;
        }
      }
      // Of two subjects the first is an item's whose number was not read, or this one's: nothing tells where this begins,
      // nor, where they have one sender between them, whose that is.
      // One that another item's number may have followed is that one's.
      const { subjects, senders, opens, passed } = block;
      const subject = passed ? null : block.subject;
      const from = passed || (subjects > 1 && senders < subjects) ? null : block.from;
      const stretch: Stretch = { opens: subjects === 1 && !passed ? opens : null, keyed: L.start(i) };
      last = stretch;
      // What was read for this number is let go with it, one read before included, or the next item would take it.
      block = NOTHING;
      const known = seen.get(key);
      if (known) {
        readAgain(known, locate(L.start(i)), stretch);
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
        stretch,
      );
      entities.push(e);
      seen.set(key, e);
    }
    if (last !== null && block.opens !== null) last.ends = block.opens;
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
