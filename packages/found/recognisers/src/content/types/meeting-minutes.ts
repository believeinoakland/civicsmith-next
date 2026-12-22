// Meeting minutes: what a body did, item by item. Written from two measured sets of minutes, one of them of the meeting
// whose agenda `meeting_agenda` was measured on, so both carry the same file numbers. Each item's file number stands
// alone on its line as in the agenda; the minutes add the outcome after it, as a motion block or a disposition line. A
// reading is a list of legislation references each carrying its recorded outcome, and nothing more: it does not judge
// the outcome, and a draft is recorded as a draft.

import type { View } from "@civicsmith/found-jurisdictions";
import type { Assessment, Change, ContentType, Entity, Facts, Signal } from "../../../contract.ts";
import { bySeverity, change, isMeaningful, worstSignificance } from "../../changes.ts";
import { diffEntities, entity, flatten, furnitureRecurs, intactCount, readAgain } from "../entities.ts";
import { anyMatch, lineEnd, vocabPatterns } from "../vocab.ts";
import { counted, countLines, flatFirst, lineTable, scanFlatMany } from "../windows.ts";
import { fileKey, longDate } from "./meeting-agenda.ts";

// The masthead, line-anchored, with any qualifier the clerk appends; "There Are No Minutes To Be Approved" is an
// agenda's line and does not match.
const MINUTES_MASTHEAD = /^(?:Meeting\s+)?Minutes(?:\s*[-–—]\s*\S.*)?$/i;
const fileLines = (view: View): RegExp[] => vocabPatterns(view, "file_numbers", (re) => `^\\s*(${re})\\s*$`);
// An item number starts at one: a `0` alone on a line is the tally under a `NO VOTE:` label.
const ITEM_LINE = /^[1-9]\d*(?:\.\d+)*$/;
// Outcome language, matched over the flattened text because these phrases wrap.
const MOTION_MADE = /\bA motion was made by\b/i;
const MOTION_RESULT = /\bThe motion (carried|failed)\b/i;
const TALLY_LABEL = /\b(Aye|Ayes|Noe|Noes|No|Abstain|Abstained|Excused|Absent|Recused)\s*:/i;
// The retrospective frame, case-insensitive: the measured documents are set in title case.
const CONVENED = /\bconvened\s+at\s+\d{1,2}:\d{2}\s*[AaPp]\.?\s*[Mm]\.?/i;
const ADJOURNED = /\badjourned\b[^.]{0,80}?\bat\s+\d{1,2}:\d{2}\s*[AaPp]\.?[Mm]\.?/i;
const ROSTER_LABEL = /^(Present|Absent|Excused|Abstained|Recused)$/i;
// Page furniture skipped when scanning back for a heading; an unrecognized line is treated as substance.
const FURNITURE = [
  /^Page \d+$/i,
  /^Printed on /i,
  /^View Report$/i,
  /^View Legislation$/i,
  /^View (Attachment|Supplemental)\b/i,
  /^Attachments:$/i,
  /^Sponsors:$/i,
  MINUTES_MASTHEAD,
  /^[A-Z][a-z]+day, [A-Z][a-z]+ \d{1,2}, \d{4}$/,
  /^[A-Z][a-z]+ \d{1,2}, \d{4}$/,
];
const furnitureOf = (view: View): ((l: string) => boolean) => {
  const local = vocabPatterns(view, "furniture");
  return (l) => FURNITURE.some((re) => re.test(l)) || anyMatch(local, l);
};
const clockOf = (text: string, re: RegExp): string | null => flatFirst(text, re)?.m[0] ?? null;

export const meetingMinutes: ContentType = counted({
  key: "meeting_minutes",
  version: 1,
  watching: "membership",
  // Four independent families: self-naming as furniture (a rate), outcome language, the retrospective frame, and an
  // attendance roster. None of the signals minutes share with an agenda of the same meeting appears among them.
  detect(ctx) {
    const t = String(ctx.text ?? "");
    const signals: Signal[] = [];
    let made = false;
    let carried = false;
    let tallies = 0;
    let convened = false;
    let adjourned = false;
    scanFlatMany(t, [
      { re: MOTION_MADE, on: () => void (made = true) },
      { re: MOTION_RESULT, on: () => void (carried = true) },
      { re: TALLY_LABEL, on: () => void tallies++ },
      { re: CONVENED, on: () => void (convened = true) },
      { re: ADJOURNED, on: () => void (adjourned = true) },
    ]);
    const named = countLines(t, MINUTES_MASTHEAD);
    const furniture = named >= furnitureRecurs;
    if (furniture) signals.push({ code: "self_named_furniture", count: named });
    else if (named) signals.push({ code: "self_named_once", count: named });
    const motion = made && carried;
    if (motion) signals.push({ code: "motions" });
    if (tallies >= 2) signals.push({ code: "tally_labels", count: tallies });
    const outcome = motion || tallies >= 2;
    const frame = convened && adjourned;
    if (frame) signals.push({ code: "convened_adjourned" });
    const roster = countLines(t, ROSTER_LABEL) >= 2;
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
    const raw = String(ctx.text ?? "");
    const L = lineTable(raw);
    const locate = ctx.locate;
    const filePats = fileLines(ctx.view);
    const isFurniture = furnitureOf(ctx.view);
    const bodyEnds = vocabPatterns(ctx.view, "bodies", lineEnd);
    const memberTitles = vocabPatterns(ctx.view, "member_titles");
    let date: string | null = null;
    for (let i = 0; i < Math.min(L.length, 80); i++) {
      const l = L.get(i);
      if (/^[A-Za-z]+day, [A-Za-z]+ \d{1,2}, \d{4}$/.test(l)) {
        date = longDate(l);
        break;
      }
    }
    // The body's name is a running header recurring at the furniture rate, or nothing. A header the producer wrapped
    // over lines repeats every one of its lines, so a line whose line above is itself a recurring non-furniture line is
    // a wrapped tail and declined; picking one line out of a wrapped name named a body the document never names.
    let body: string | null = null;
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
        if (/^(and|or|of|the)\b/i.test(l) || /^[a-z]/.test(l)) continue;
        if (anyMatch(memberTitles, l) || isFurniture(l)) continue;
        if (!recursAt(l)) continue;
        let prev: string | null = null;
        for (let j = i - 1; j >= 0 && j >= i - 3; j--)
          if (L.get(j)) {
            prev = L.get(j);
            break;
          }
        if (prev && !isFurniture(prev) && recursAt(prev)) continue;
        body = l.replace(/^[*\s]+/, "").trim();
      }
    }
    const convened = clockOf(raw, CONVENED);
    const adjourned = clockOf(raw, ADJOURNED);
    // Draft is a fact about the record a member would be citing: minutes not yet approved can still change.
    let status: string | null = null;
    for (let i = 0; i < L.length; i++) {
      const l = L.get(i);
      if (!MINUTES_MASTHEAD.test(l)) continue;
      const q = /[-–—]\s*(\S.*)$/.exec(l);
      status = q ? (q[1] ?? "").trim() : "unqualified";
      break;
    }
    // Attendance is a fact, not entities: a person's name is not a key the source assigned, and a re-spelling would
    // read as a person leaving the body.
    const roster: Record<string, string> = {};
    for (let i = 0; i < L.length; i++) {
      const lab = ROSTER_LABEL.exec(L.get(i));
      if (!lab) continue;
      const above = L.get(i - 1);
      if (!above || isFurniture(above) || ROSTER_LABEL.test(above)) continue;
      const key = (lab[1] ?? "").toLowerCase();
      if (!roster[key]) roster[key] = above;
    }
    const entities: Entity[] = [];
    const seen = new Map<string, Entity>();
    let pendingSubject: string | null = null;
    let pendingFrom: string | null = null;
    let pendingItem: string | null = null;
    let expect: string | null = null;
    for (let i = 0; i < L.length; i++) {
      const line = L.get(i);
      if (!line) continue;
      // The item number opens the block in the minutes, so it is carried forward rather than scanned back for.
      if (ITEM_LINE.test(line) && fileKey(filePats, line) === null) {
        pendingItem = line;
        continue;
      }
      const lab = /^(Subject|From):\s*(.*)$/.exec(line);
      if (lab) {
        if (lab[2]) {
          if (lab[1] === "Subject") pendingSubject = lab[2];
          else pendingFrom = lab[2];
          expect = null;
        } else expect = lab[1] ?? null;
        continue;
      }
      if (expect) {
        if (expect === "Subject") pendingSubject = line;
        else pendingFrom = line;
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
      const mo =
        /\bA motion was made by\s+(.+?),\s*seconded by\s+(.+?),\s*that\s+this matter be\s+(.+?)\.\s*The motion\s+(carried|failed)\b/i.exec(
          window,
        );
      const di = /\bThis\s+([A-Z][\w ]{2,40}?)\s+be\s+([^.]{2,90})\./.exec(window);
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
      for (const m of window.matchAll(
        /\b(Aye|Ayes|Noe|Noes|No|Abstain|Abstained|Excused|Absent|Recused|NO VOTE)\s*:\s*(.*?)(?=\b(?:Aye|Ayes|Noe|Noes|No|Abstain|Abstained|Excused|Absent|Recused|NO VOTE)\s*:|$)/gi,
      )) {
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
      pendingSubject = null;
      pendingFrom = null;
      pendingItem = null;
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
