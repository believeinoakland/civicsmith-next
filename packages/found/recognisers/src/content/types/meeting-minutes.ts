// Meeting minutes: what a body did, item by item. Written from two measured sets of minutes, one of them of the meeting
// whose agenda `meeting_agenda` was measured on, so both carry the same file numbers. Each item's file number stands
// alone on its line as in the agenda; the minutes add the outcome after it, as a motion block or a disposition line. A
// reading is a list of legislation references each carrying its recorded outcome, and nothing more: it does not judge
// the outcome, and a draft is recorded as a draft.

import type { View } from "@civicsmith/found-jurisdictions";
import type { Assessment, Change, ContentType, Entity, Facts, Signal } from "../../../contract.ts";
import { bySeverity, change, isMeaningful, worstSignificance } from "../../changes.ts";
import { awaitedValue, unmarked } from "../awaited.ts";
import { datedFurnitureLine, longDate, longDateLine, MONTH_DAY_YEAR_LINE } from "../dates.ts";
import { diffEntities, entity, flatten, furnitureRecurs, intactCount, readAgain } from "../entities.ts";
import {
  allUses,
  anyMatch,
  languagePiece,
  lineEnd,
  usePatterns,
  useRegex,
  vocabPatterns,
  type WordNeeds,
  wordsLacking,
} from "../vocab.ts";
import { counted, countLines, flatFirst, lineTable, scanFlatMany } from "../windows.ts";
import { fileKey, labelOf, rankOf, recommends } from "./meeting-agenda.ts";

// The jurisdiction's minutes words: the masthead (line-anchored, with any qualifier the clerk appends, so that "There
// Are No Minutes To Be Approved", an agenda's line, does not match), the outcome language (matched over the flattened
// text because those phrases wrap), the retrospective frame, the attendance labels, the print furniture, the labeled
// item blocks, and the motion, disposition and tally a recorded outcome is read from.
const W = "minutes_words";
// What it reads by: lacking any of it, it answers its code and reads nothing.
const NEEDS: WordNeeds = { keys: { minutes_words: allUses(W) }, language: true };
const fileLines = (view: View): RegExp[] => vocabPatterns(view, "file_numbers", (re) => `^\\s*(${re})\\s*$`);
// An item number starts at one: a `0` alone on a line is the tally under a `NO VOTE:` label.
const ITEM_LINE = /^[1-9]\d*(?:\.\d+)*$/;
// The print furniture: the minutes' own, the masthead, and a dated line in the view's language.
const printFurniture = (view: View): RegExp[] => {
  const masthead = useRegex(view, W, "masthead");
  return [
    ...usePatterns(view, W, "furniture"),
    ...(masthead ? [masthead] : []),
    datedFurnitureLine(view),
    MONTH_DAY_YEAR_LINE,
  ];
};
// Page furniture skipped when scanning back for a heading; an unrecognized line is treated as substance.
const furnitureOf = (view: View, print: readonly RegExp[]): ((l: string) => boolean) => {
  const local = vocabPatterns(view, "furniture");
  return (l) => print.some((re) => re.test(l)) || anyMatch(local, l);
};
const clockOf = (text: string, re: RegExp | null): string | null => (re ? (flatFirst(text, re)?.m[0] ?? null) : null);
const never = /(?!)/;
const firstExec = (pats: readonly RegExp[], s: string): RegExpExecArray | null => {
  for (const re of pats) {
    const m = re.exec(s);
    if (m) return m;
  }
  return null;
};

export const meetingMinutes: ContentType = counted({
  key: "meeting_minutes",
  version: 2,
  watching: "membership",
  // Four independent families: self-naming as furniture (a rate), outcome language, the retrospective frame, and an
  // attendance roster. None of the signals minutes share with an agenda of the same meeting appears among them.
  detect(ctx) {
    const t = String(ctx.text ?? "");
    const lacking = wordsLacking(ctx.view, NEEDS);
    if (lacking) return { match: false, confidence: "none", why: lacking };
    const v = ctx.view;
    const signals: Signal[] = [];
    let made = false;
    let carried = false;
    let tallies = 0;
    let convened = false;
    let adjourned = false;
    scanFlatMany(t, [
      { re: useRegex(v, W, "motion_made") ?? never, on: () => void (made = true) },
      { re: useRegex(v, W, "motion_result") ?? never, on: () => void (carried = true) },
      { re: useRegex(v, W, "tally_label") ?? never, on: () => void tallies++ },
      { re: useRegex(v, W, "convened") ?? never, on: () => void (convened = true) },
      { re: useRegex(v, W, "adjourned") ?? never, on: () => void (adjourned = true) },
    ]);
    const masthead = useRegex(v, W, "masthead");
    const named = masthead ? countLines(t, masthead) : 0;
    const furniture = named >= furnitureRecurs;
    if (furniture) signals.push({ code: "self_named_furniture", count: named });
    else if (named) signals.push({ code: "self_named_once", count: named });
    const motion = made && carried;
    if (motion) signals.push({ code: "motions" });
    if (tallies >= 2) signals.push({ code: "tally_labels", count: tallies });
    const outcome = motion || tallies >= 2;
    const frame = convened && adjourned;
    if (frame) signals.push({ code: "convened_adjourned" });
    const attendanceLabel = useRegex(v, W, "attendance_label");
    const roster = !!attendanceLabel && countLines(t, attendanceLabel) >= 2;
    if (roster) signals.push({ code: "attendance_roster" });
    // Certain needs the masthead at furniture rate and one other family: an agenda packet quoting last meeting's
    // motions is the failure this guards. Likely on two other families, which a one-page set of minutes can give.
    const others = [outcome, frame, roster].filter(Boolean).length;
    if (furniture && others >= 1) return { match: true, confidence: "certain", signals };
    if (others >= 2) return { match: true, confidence: "likely", signals };
    return { match: false, confidence: "none" };
  },
  // It positions the reference (the file number on its own line), not the outcome, which may cross a page break.
  parse(ctx) {
    const lacking = wordsLacking(ctx.view, NEEDS);
    if (lacking) return { entities: [], why: lacking };
    const raw = String(ctx.text ?? "");
    const L = lineTable(raw);
    const locate = ctx.locate;
    const filePats = fileLines(ctx.view);
    const print = printFurniture(ctx.view);
    const isFurniture = furnitureOf(ctx.view, print);
    const bodyEnds = vocabPatterns(ctx.view, "bodies", lineEnd);
    const memberTitles = vocabPatterns(ctx.view, "member_titles");
    const v = ctx.view;
    let date: string | null = null;
    const dateLine = longDateLine(v, true);
    for (let i = 0; i < Math.min(L.length, 80); i++) {
      const l = L.get(i);
      if (dateLine.test(l)) {
        date = longDate(v, l);
        break;
      }
    }
    // The body's name is a running header recurring at the furniture rate, or nothing. A header the producer wrapped
    // over lines repeats every one of its lines, so a line whose line above is itself a recurring non-furniture line is
    // a wrapped tail and declined; picking one line out of a wrapped name named a body the document never names.
    let body: string | null = null;
    // A line opening with a word that continues a sentence is a wrapped tail, never a body's name.
    const continuation = new RegExp(`^${languagePiece(v, "continuation_words")}\\b`, "i");
    {
      const recurs = new Map<string, boolean>();
      const recursAt = (l: string): boolean => {
        let r = recurs.get(l);
        if (r === undefined) {
          let n = 0;
          for (let k = 0; k < L.length && n < furnitureRecurs; k++) if (L.get(k) === l) n++;
          r = n >= furnitureRecurs;
          recurs.set(l, r);
        }
        return r;
      };
      // Searched in the masthead only: a recurring address block further down is not the body that met.
      for (let i = 0; i < Math.min(L.length, 40) && !body; i++) {
        const l = L.get(i);
        if (!l || l.length > 80) continue;
        if (!anyMatch(bodyEnds, l)) continue;
        if (continuation.test(l) || /^[a-z]/.test(l)) continue;
        if (anyMatch(memberTitles, l) || isFurniture(l)) continue;
        if (!recursAt(l)) continue;
        let prev: string | null = null;
        for (let j = i - 1; j >= 0 && j >= i - 3; j--)
          if (L.get(j)) {
            prev = L.get(j);
            break;
          }
        if (prev && !isFurniture(prev) && recursAt(prev)) continue;
        body = unmarked(l);
      }
    }
    const convened = clockOf(raw, useRegex(v, W, "convened"));
    const adjourned = clockOf(raw, useRegex(v, W, "adjourned"));
    const masthead = useRegex(v, W, "masthead");
    // Draft is a fact about the record a member would be citing: minutes not yet approved can still change.
    let status: string | null = null;
    for (let i = 0; i < L.length; i++) {
      const l = L.get(i);
      if (!masthead?.test(l)) continue;
      const q = /[-–—]\s*(\S.*)$/.exec(l);
      status = q ? (q[1] ?? "").trim() : "unqualified";
      break;
    }
    // Attendance is a fact, not entities: a person's name is not a key the source assigned, and a re-spelling would
    // read as a person leaving the body.
    const roster: Record<string, string> = {};
    const attendanceLabel = useRegex(v, W, "attendance_label");
    for (let i = 0; i < L.length && attendanceLabel; i++) {
      const lab = attendanceLabel.exec(L.get(i));
      if (!lab) continue;
      const above = L.get(i - 1);
      if (!above || isFurniture(above) || attendanceLabel.test(above)) continue;
      const key = (lab[1] ?? "").toLowerCase();
      if (!roster[key]) roster[key] = above;
    }
    const entities: Entity[] = [];
    const seen = new Map<string, Entity>();
    let pendingSubject: string | null = null;
    let pendingFrom: string | null = null;
    let pendingItem: string | null = null;
    // The last item number of each rank since the last matter. A bare one before a longer one is a page's.
    const numbered = new Map<number, string>();
    let expect: "subject" | "from" | null = null;
    const subjectLabel = usePatterns(v, W, "subject_label");
    const fromLabel = usePatterns(v, W, "from_label");
    const valueBy = awaitedValue(L, {
      page: (l) => anyMatch(print, l),
      local: (l) => isFurniture(l) || unmarked(l) === body,
      label: (l) => labelOf(subjectLabel, l) !== null || labelOf(fromLabel, l) !== null,
      ends: recommends(v),
    });
    // The last line that was not empty.
    let above = "";
    let line = "";
    const motionRecord = usePatterns(v, W, "motion_record");
    const disposition = usePatterns(v, W, "disposition");
    const voteTally = usePatterns(v, W, "vote_tally", null, "g");
    for (let i = 0; i < L.length; i++) {
      if (!L.get(i)) continue;
      above = line;
      line = L.get(i);
      // The item number opens the block in the minutes, so it is carried forward rather than scanned back for.
      if (ITEM_LINE.test(line) && fileKey(filePats, line) === null) {
        // What was read under the item before is not this one's, where that one's number was not read.
        const rank = rankOf(line);
        if ((numbered.get(rank) ?? line) !== line) pendingSubject = pendingFrom = expect = null;
        if (rank > 1) numbered.delete(1);
        numbered.set(rank, line);
        pendingItem = line;
        continue;
      }
      const subjectAt = labelOf(subjectLabel, line);
      const fromAt = subjectAt === null ? labelOf(fromLabel, line) : null;
      if (subjectAt !== null || fromAt !== null) {
        const value = subjectAt ?? fromAt ?? "";
        const which = subjectAt !== null ? "subject" : "from";
        // A label with no value has none: the value of the one before it is another matter's.
        if (which === "subject") pendingSubject = value || null;
        else pendingFrom = value || null;
        expect = value ? null : which;
        continue;
      }
      const key = fileKey(filePats, line);
      // A matter's number is never the value of a label that has none.
      if (expect && key === null) {
        const { value, awaited } = valueBy(expect, expect === "subject" ? pendingSubject : pendingFrom, line, above);
        if (expect === "subject") pendingSubject = value;
        else pendingFrom = value;
        if (!awaited) expect = null;
        continue;
      }
      if (key === null) continue;
      numbered.clear();
      const known = seen.get(key);
      if (known) {
        readAgain(known, locate(L.start(i)));
        // What was read for it is let go with it, or the next matter would take it.
        pendingSubject = pendingFrom = pendingItem = expect = null;
        continue;
      }
      const item = pendingItem;
      let heading: string | null = null;
      for (let j = i - 1, hops = 0; j >= 0 && hops < 8; j--) {
        const prev = L.get(j);
        if (!prev) continue;
        hops++;
        if (ITEM_LINE.test(prev)) continue;
        const prevFile = fileKey(filePats, prev) !== null;
        if (isFurniture(prev) || prevFile) {
          if (prevFile) break;
          continue;
        }
        heading = prev;
        break;
      }
      // The outcome, read forward to the next file number so an item never borrows the next one's result, over the
      // flattened span because both shapes wrap.
      let end = L.length;
      for (let j = i + 1; j < L.length; j++)
        if (fileKey(filePats, L.get(j)) !== null) {
          end = j;
          break;
        }
      const span: string[] = [];
      for (let j = i + 1; j < end; j++) span.push(L.get(j));
      const window = flatten(span.join("\n"));
      // The motion as recorded (who moved, who seconded, what, and its result in groups 1 to 4), else the disposition
      // line (what, and what was done with it, in groups 1 and 2).
      const mo = firstExec(motionRecord, window);
      const di = mo ? null : firstExec(disposition, window);
      let outcome: string | null = null;
      let movedBy: string | null = null;
      let secondedBy: string | null = null;
      let result: string | null = null;
      if (mo) {
        movedBy = (mo[1] ?? "").trim();
        secondedBy = (mo[2] ?? "").trim();
        outcome = (mo[3] ?? "").trim();
        result = (mo[4] ?? "").toLowerCase();
      } else if (di) outcome = `${(di[1] ?? "").trim()} ${(di[2] ?? "").trim()}`.trim();
      // The vote as recorded: each tally label with the count after it, never summed.
      const vote: Record<string, number> = {};
      // Each tally (its label in group 1, what follows it in group 2).
      for (const re of voteTally)
        for (const m of window.matchAll(re)) {
          const n = /(\d+)\s*-/.exec(m[2] ?? "");
          if (n) vote[(m[1] ?? "").toLowerCase()] = Number(n[1]);
        }
      const label = pendingSubject ?? heading;
      // A null outcome means this reader could not say, never that nothing happened.
      const facts: Facts = {
        subject: pendingSubject,
        from: pendingFrom,
        item,
        outcome: outcome || null,
        result: result || null,
        moved_by: movedBy,
        seconded_by: secondedBy,
        vote: Object.keys(vote).length ? vote : null,
      };
      const e = entity(key, "legislation", label === null ? null : label.slice(0, 160), facts, locate(L.start(i)));
      entities.push(e);
      seen.set(key, e);
      pendingSubject = pendingFrom = pendingItem = expect = null;
    }
    return {
      entities,
      body,
      bodyWhy: body ? null : bodyEnds.length ? "no_running_body_line" : "no_body_vocabulary",
      date,
      convened,
      adjourned,
      status,
      referencesWhy: filePats.length ? null : "no_file_number_form",
      attendance: Object.keys(roster).length ? roster : null,
      alsoSatisfies: ctx.alsoSatisfies(),
      at: ctx.at,
    };
  },
  assess(a, b): Assessment {
    if (!a.entities.length || !b.entities.length)
      return { meaningful: null, significance: null, changes: [], confirmed: null, why: "minutes_unread" };
    const d = diffEntities(a.entities, b.entities);
    const changes: Change[] = [];
    // A recorded outcome or vote moving is the record's own subject; the item's wording moving is a notice.
    const HEAVY = new Set(["outcome", "result", "vote", "moved_by", "seconded_by"]);
    for (const alt of d.altered) {
      const heavy = alt.moved.filter((m) => HEAVY.has(m.fact));
      const light = alt.moved.filter((m) => !HEAVY.has(m.fact));
      if (heavy.length)
        changes.push(change("outcome_changed", { key: alt.entity.key, label: alt.entity.label, moved: heavy }));
      if (light.length)
        changes.push(change("item_changed", { key: alt.entity.key, label: alt.entity.label, moved: light }));
    }
    // A matter vanishing from the record of a past meeting has no moving window to excuse it.
    for (const e of d.gone) changes.push(change("item_pulled", { key: e.key, label: e.label }));
    for (const e of d.appeared) changes.push(change("item_added", { key: e.key, label: e.label }));
    const sorted = bySeverity(changes);
    const intact = intactCount(a.entities, b.entities);
    return {
      meaningful: isMeaningful(sorted),
      significance: worstSignificance(sorted),
      changes: sorted,
      confirmed: intact ? { entries: b.entities.length, intact } : null,
      why: sorted.length ? "minutes_changes" : "minutes_unchanged",
    };
  },
});
